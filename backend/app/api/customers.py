from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database.connection import get_db
from backend.app.models.models import Customer, User, AuditLog
from backend.app.schemas.schemas import CustomerResponse, CustomerCreate
from backend.app.api.deps import require_role, get_current_user

router = APIRouter(prefix="/customers", tags=["Customer Management"])

@router.get("", response_model=List[CustomerResponse], dependencies=[Depends(require_role(["Super Admin", "Manager", "Cashier"]))])
def list_customers(db: Session = Depends(get_db)):
    return db.query(Customer).all()

@router.get("/{customer_id}", response_model=CustomerResponse, dependencies=[Depends(require_role(["Super Admin", "Manager", "Cashier"]))])
def get_customer(customer_id: int, db: Session = Depends(get_db)):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@router.post("", response_model=CustomerResponse, dependencies=[Depends(require_role(["Super Admin", "Manager", "Cashier"]))])
def create_customer(
    customer_in: CustomerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Customer).filter(Customer.phone == customer_in.phone).first()
    if existing:
        raise HTTPException(status_code=400, detail="Customer with this phone number already exists")
        
    customer = Customer(
        name=customer_in.name,
        phone=customer_in.phone,
        email=customer_in.email
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    
    # Audit log
    log = AuditLog(user_id=current_user.id, action="CREATE_CUSTOMER", target="customers", details=f"Created customer {customer.name} ({customer.phone})")
    db.add(log)
    db.commit()
    
    return customer

@router.put("/{customer_id}", response_model=CustomerResponse, dependencies=[Depends(require_role(["Super Admin", "Manager", "Cashier"]))])
def update_customer(
    customer_id: int,
    customer_in: CustomerCreate, # Reuse Create schema
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    customer.name = customer_in.name
    customer.phone = customer_in.phone
    customer.email = customer_in.email
    
    db.commit()
    db.refresh(customer)
    
    # Audit log
    log = AuditLog(user_id=current_user.id, action="UPDATE_CUSTOMER", target="customers", details=f"Updated customer ID {customer.id}")
    db.add(log)
    db.commit()
    
    return customer

@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_role(["Super Admin"]))])
def delete_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    # Audit log
    log = AuditLog(user_id=current_user.id, action="DELETE_CUSTOMER", target="customers", details=f"Deleted customer {customer.name} ({customer.phone})")
    db.add(log)
    
    db.delete(customer)
    db.commit()
    return None
