from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Optional
import random

from backend.app.database.connection import get_db
from backend.app.models.models import Order, OrderItem, MenuItem, Table, Customer, User, AuditLog
from backend.app.schemas.schemas import OrderResponse, OrderCreate, OrderUpdate
from backend.app.api.deps import require_role, get_current_user, get_current_user_optional

router = APIRouter(prefix="/orders", tags=["Order & Billing (POS)"])

def generate_invoice_number() -> str:
    date_str = datetime.utcnow().strftime("%Y%m%d")
    rand_digits = random.randint(1000, 9999)
    return f"INV-{date_str}-{rand_digits}"

@router.get("", response_model=List[OrderResponse])
def list_orders(
    status: Optional[str] = None,
    payment_status: Optional[str] = None,
    table_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    stmt = db.query(Order)
    if status:
        stmt = stmt.filter(Order.status == status)
    if payment_status:
        stmt = stmt.filter(Order.payment_status == payment_status)
    if table_id:
        stmt = stmt.filter(Order.table_id == table_id)
        
    orders = stmt.order_by(Order.created_at.desc()).all()
    
    # Map relation items for validation
    response = []
    for order in orders:
        resp = OrderResponse.model_validate(order)
        # Fetch table details
        if order.table_id:
            table = db.query(Table).filter(Table.id == order.table_id).first()
            resp.table_number = table.number if table else None
        # Add item details
        item_responses = []
        for item in order.items:
            item_resp = item
            menu_item = db.query(MenuItem).filter(MenuItem.id == item.menu_item_id).first()
            item_resp.menu_item_name = menu_item.name if menu_item else "Unknown Item"
            item_resp.is_veg = menu_item.is_veg if menu_item else True
            item_responses.append(item_resp)
        resp.items = item_responses
        response.append(resp)
        
    return response

@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    resp = OrderResponse.model_validate(order)
    if order.table_id:
        table = db.query(Table).filter(Table.id == order.table_id).first()
        resp.table_number = table.number if table else None
        
    item_responses = []
    for item in order.items:
        item_resp = item
        menu_item = db.query(MenuItem).filter(MenuItem.id == item.menu_item_id).first()
        item_resp.menu_item_name = menu_item.name if menu_item else "Unknown Item"
        item_resp.is_veg = menu_item.is_veg if menu_item else True
        item_responses.append(item_resp)
    resp.items = item_responses
    return resp

@router.post("", response_model=OrderResponse)
def create_order(
    order_in: OrderCreate,
    db: Session = Depends(get_db),
    # Optional authorization since customers might place orders directly from QR menu
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    # Verify table if provided
    table = None
    if order_in.table_id:
        table = db.query(Table).filter(Table.id == order_in.table_id).first()
        if not table:
            raise HTTPException(status_code=400, detail="Invalid Table ID")
            
    # Create order object
    order = Order(
        table_id=order_in.table_id,
        invoice_number=generate_invoice_number(),
        status="Completed" if order_in.payment_method else "Pending",
        customer_name=order_in.customer_name,
        customer_phone=order_in.customer_phone,
        customer_email=order_in.customer_email,
        payment_method=order_in.payment_method,
        payment_status="Paid" if order_in.payment_method else "Unpaid",
        discount_amount=order_in.discount_amount
    )
    db.add(order)
    db.commit() # Get order ID
    
    # Process items
    subtotal = 0.0
    for item_in in order_in.items:
        menu_item = db.query(MenuItem).filter(MenuItem.id == item_in.menu_item_id).first()
        if not menu_item:
            db.delete(order)
            db.commit()
            raise HTTPException(status_code=400, detail=f"Menu Item ID {item_in.menu_item_id} not found")
        if not menu_item.is_available:
            db.delete(order)
            db.commit()
            raise HTTPException(status_code=400, detail=f"Menu Item '{menu_item.name}' is currently unavailable")
            
        unit_price = menu_item.price
        total_price = unit_price * item_in.quantity
        subtotal += total_price
        
        order_item = OrderItem(
            order_id=order.id,
            menu_item_id=menu_item.id,
            quantity=item_in.quantity,
            unit_price=unit_price,
            total_price=total_price,
            notes=item_in.notes
        )
        db.add(order_item)
        
    # Financial calculation (Taxes and Charges)
    tax_rate = 0.05  # 5% GST
    service_charge_rate = 0.05  # 5% Service Charge
    
    tax_amount = round(subtotal * tax_rate, 2)
    service_charge = round(subtotal * service_charge_rate, 2)
    grand_total = subtotal + tax_amount + service_charge - order_in.discount_amount
    
    order.total_amount = subtotal
    order.tax_amount = tax_amount
    order.service_charge = service_charge
    order.grand_total = max(grand_total, 0.0)
    
    # Update table status
    if table:
        table.status = "Occupied"
        
    # Customer loyalty and details update
    if order_in.customer_phone and order_in.customer_name:
        customer = db.query(Customer).filter(Customer.phone == order_in.customer_phone).first()
        if not customer:
            customer = Customer(
                name=order_in.customer_name,
                phone=order_in.customer_phone,
                email=order_in.customer_email
            )
            db.add(customer)
            db.commit()
            db.refresh(customer)
            
        customer.total_spend += order.grand_total
        # 1 loyalty point per 100 INR spent
        customer.loyalty_points += int(order.grand_total // 100)
        
    db.commit()
    db.refresh(order)
    
    # Log Audit
    creator_info = current_user.email if current_user else "Customer (QR Code)"
    log = AuditLog(
        user_id=current_user.id if current_user else None,
        action="CREATE_ORDER",
        target="orders",
        details=f"Order created by {creator_info}. Invoice: {order.invoice_number}, Total: {order.grand_total}"
    )
    db.add(log)
    db.commit()
    
    # Build complete response
    resp = OrderResponse.model_validate(order)
    resp.table_number = table.number if table else None
    
    item_responses = []
    for item in order.items:
        item_resp = item
        menu_item = db.query(MenuItem).filter(MenuItem.id == item.menu_item_id).first()
        item_resp.menu_item_name = menu_item.name
        item_resp.is_veg = menu_item.is_veg
        item_responses.append(item_resp)
    resp.items = item_responses
    
    return resp

@router.put("/{order_id}", response_model=OrderResponse, dependencies=[Depends(require_role(["Super Admin", "Manager", "Cashier"]))])
def update_order(
    order_id: int,
    order_in: OrderUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if order_in.status is not None:
        order.status = order_in.status
        # Handle Table status changes depending on Order Status
        if order.table_id:
            table = db.query(Table).filter(Table.id == order.table_id).first()
            if table:
                if order.status in ["Completed", "Cancelled"]:
                    table.status = "Cleaning" if order.status == "Completed" else "Available"
                    
    if order_in.payment_method is not None:
        order.payment_method = order_in.payment_method
    if order_in.payment_status is not None:
        order.payment_status = order_in.payment_status
        if order_in.payment_status == "Paid" and order.status == "Served":
            order.status = "Completed"
            if order.table_id:
                table = db.query(Table).filter(Table.id == order.table_id).first()
                if table:
                    table.status = "Cleaning"
                    
    if order_in.discount_amount is not None:
        order.discount_amount = order_in.discount_amount
        # Recompute grand total
        subtotal = order.total_amount
        tax_amount = order.tax_amount
        service_charge = order.service_charge
        grand_total = subtotal + tax_amount + service_charge - order_in.discount_amount
        order.grand_total = max(grand_total, 0.0)
        
    if order_in.customer_name is not None:
        order.customer_name = order_in.customer_name
    if order_in.customer_phone is not None:
        order.customer_phone = order_in.customer_phone
    if order_in.customer_email is not None:
        order.customer_email = order_in.customer_email
        
    db.commit()
    db.refresh(order)
    
    # Audit Log
    log = AuditLog(
        user_id=current_user.id,
        action="UPDATE_ORDER",
        target="orders",
        details=f"Updated order ID {order.id}. Status: {order.status}, Payment Status: {order.payment_status}"
    )
    db.add(log)
    db.commit()
    
    resp = OrderResponse.model_validate(order)
    if order.table_id:
        table = db.query(Table).filter(Table.id == order.table_id).first()
        resp.table_number = table.number if table else None
        
    item_responses = []
    for item in order.items:
        item_resp = item
        menu_item = db.query(MenuItem).filter(MenuItem.id == item.menu_item_id).first()
        item_resp.menu_item_name = menu_item.name if menu_item else "Unknown Item"
        item_resp.is_veg = menu_item.is_veg if menu_item else True
        item_responses.append(item_resp)
    resp.items = item_responses
    
    return resp
