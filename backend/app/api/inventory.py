from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from backend.app.database.connection import get_db
from backend.app.models.models import InventoryItem, InventoryTransaction, User, AuditLog
from backend.app.schemas.schemas import (
    InventoryItemResponse, InventoryItemCreate, 
    InventoryTransactionResponse, InventoryTransactionCreate
)
from backend.app.api.deps import require_role, get_current_user

router = APIRouter(prefix="/inventory", tags=["Inventory Management"])

@router.get("", response_model=List[InventoryItemResponse], dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def list_inventory_items(db: Session = Depends(get_db)):
    return db.query(InventoryItem).all()

@router.get("/alerts", response_model=List[InventoryItemResponse], dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def get_low_inventory_alerts(db: Session = Depends(get_db)):
    return db.query(InventoryItem).filter(InventoryItem.quantity <= InventoryItem.alert_threshold).all()

@router.post("", response_model=InventoryItemResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def create_inventory_item(
    item_in: InventoryItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(InventoryItem).filter(InventoryItem.name == item_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Inventory item with this name already exists")
        
    item = InventoryItem(**item_in.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    
    # Audit log
    log = AuditLog(user_id=current_user.id, action="CREATE_INVENTORY_ITEM", target="inventory", details=f"Created inventory item {item.name}")
    db.add(log)
    db.commit()
    
    return item

@router.put("/{item_id}", response_model=InventoryItemResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def update_inventory_item(
    item_id: int,
    item_in: InventoryItemCreate, # Reuse create schema
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")
        
    item.name = item_in.name
    item.quantity = item_in.quantity
    item.unit = item_in.unit
    item.alert_threshold = item_in.alert_threshold
    item.supplier_name = item_in.supplier_name
    item.supplier_contact = item_in.supplier_contact
    
    db.commit()
    db.refresh(item)
    
    # Audit log
    log = AuditLog(user_id=current_user.id, action="UPDATE_INVENTORY_ITEM", target="inventory", details=f"Updated inventory item ID {item.id}")
    db.add(log)
    db.commit()
    
    return item

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def delete_inventory_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")
        
    # Audit log
    log = AuditLog(user_id=current_user.id, action="DELETE_INVENTORY_ITEM", target="inventory", details=f"Deleted inventory item {item.name}")
    db.add(log)
    
    db.delete(item)
    db.commit()
    return None

# --- INVENTORY TRANSACTIONS ---
@router.post("/{item_id}/transaction", response_model=InventoryTransactionResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def record_transaction(
    item_id: int,
    tx_in: InventoryTransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")
        
    if tx_in.transaction_type == "Purchase":
        item.quantity += tx_in.quantity
    elif tx_in.transaction_type == "Consumption":
        if item.quantity < tx_in.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock. Available: {item.quantity} {item.unit}")
        item.quantity -= tx_in.quantity
    elif tx_in.transaction_type == "Adjustment":
        item.quantity = tx_in.quantity # Adjust to exact amount
    else:
        raise HTTPException(status_code=400, detail="Invalid transaction type. Choose Purchase, Consumption, or Adjustment")
        
    tx = InventoryTransaction(
        inventory_item_id=item_id,
        transaction_type=tx_in.transaction_type,
        quantity=tx_in.quantity,
        cost=tx_in.cost,
        reference=tx_in.reference
    )
    
    db.add(tx)
    db.commit()
    db.refresh(tx)
    
    # Audit log
    log = AuditLog(
        user_id=current_user.id, 
        action="INVENTORY_TX", 
        target="inventory_transactions", 
        details=f"Recorded {tx.transaction_type} of {tx.quantity} units for {item.name}"
    )
    db.add(log)
    db.commit()
    
    tx_resp = InventoryTransactionResponse.model_validate(tx)
    tx_resp.inventory_item_name = item.name
    return tx_resp

@router.get("/{item_id}/transactions", response_model=List[InventoryTransactionResponse], dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def get_item_transactions(item_id: int, db: Session = Depends(get_db)):
    txs = db.query(InventoryTransaction).filter(InventoryTransaction.inventory_item_id == item_id).order_by(InventoryTransaction.created_at.desc()).all()
    
    response = []
    for tx in txs:
        tx_resp = InventoryTransactionResponse.model_validate(tx)
        item = db.query(InventoryItem).filter(InventoryItem.id == tx.inventory_item_id).first()
        tx_resp.inventory_item_name = item.name if item else "Unknown Item"
        response.append(tx_resp)
        
    return response
