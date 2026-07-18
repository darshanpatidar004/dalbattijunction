from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database.connection import get_db
from backend.app.models.models import Table, User, AuditLog
from backend.app.schemas.schemas import TableResponse, TableCreate, TableUpdate
from backend.app.api.deps import require_role, get_current_user

router = APIRouter(prefix="/tables", tags=["Table Management"])

@router.get("", response_model=List[TableResponse])
def get_tables(db: Session = Depends(get_db)):
    return db.query(Table).all()

@router.get("/{table_id}", response_model=TableResponse)
def get_table(table_id: int, db: Session = Depends(get_db)):
    table = db.query(Table).filter(Table.id == table_id).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
    return table

@router.post("", response_model=TableResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def create_table(
    table_in: TableCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Table).filter(Table.number == table_in.number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Table number already exists")
        
    table = Table(number=table_in.number, capacity=table_in.capacity, status=table_in.status)
    db.add(table)
    db.commit()
    db.refresh(table)
    
    # Audit log
    log = AuditLog(user_id=current_user.id, action="CREATE_TABLE", target="tables", details=f"Created table {table.number}")
    db.add(log)
    db.commit()
    
    return table

@router.put("/{table_id}", response_model=TableResponse, dependencies=[Depends(require_role(["Super Admin", "Manager", "Cashier"]))])
def update_table(
    table_id: int,
    table_in: TableUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    table = db.query(Table).filter(Table.id == table_id).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
        
    # Standard role checks: Cashier can only update status
    if current_user.role == "Cashier" and (table_in.number is not None or table_in.capacity is not None):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cashier can only update table status"
        )
        
    if table_in.number is not None:
        table.number = table_in.number
    if table_in.capacity is not None:
        table.capacity = table_in.capacity
    if table_in.status is not None:
        table.status = table_in.status
        
    db.commit()
    db.refresh(table)
    
    # Audit log
    log = AuditLog(user_id=current_user.id, action="UPDATE_TABLE", target="tables", details=f"Updated table ID {table.id} (Status: {table.status})")
    db.add(log)
    db.commit()
    
    return table

@router.delete("/{table_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def delete_table(
    table_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    table = db.query(Table).filter(Table.id == table_id).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
        
    # Audit log
    log = AuditLog(user_id=current_user.id, action="DELETE_TABLE", target="tables", details=f"Deleted table {table.number}")
    db.add(log)
    
    db.delete(table)
    db.commit()
    return None
