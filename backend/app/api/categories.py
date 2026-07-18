from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database.connection import get_db
from backend.app.models.models import Category, User, AuditLog
from backend.app.schemas.schemas import CategoryResponse, CategoryCreate, CategoryUpdate
from backend.app.api.deps import require_role, get_current_user

router = APIRouter(prefix="/categories", tags=["Menu Categories"])

@router.get("", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()

@router.get("/{category_id}", response_model=CategoryResponse)
def get_category(category_id: int, db: Session = Depends(get_db)):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category

@router.post("", response_model=CategoryResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def create_category(
    category_in: CategoryCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Category).filter(Category.name == category_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category name already exists")
        
    category = Category(name=category_in.name, description=category_in.description)
    db.add(category)
    db.commit()
    db.refresh(category)
    
    # Log audit
    log = AuditLog(user_id=current_user.id, action="CREATE_CATEGORY", target="categories", details=f"Created category {category.name}")
    db.add(log)
    db.commit()
    
    return category

@router.put("/{category_id}", response_model=CategoryResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def update_category(
    category_id: int, 
    category_in: CategoryUpdate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
        
    if category_in.name is not None:
        category.name = category_in.name
    if category_in.description is not None:
        category.description = category_in.description
        
    db.commit()
    db.refresh(category)
    
    # Log audit
    log = AuditLog(user_id=current_user.id, action="UPDATE_CATEGORY", target="categories", details=f"Updated category ID {category.id}")
    db.add(log)
    db.commit()
    
    return category

@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def delete_category(
    category_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
        
    # Log audit
    log = AuditLog(user_id=current_user.id, action="DELETE_CATEGORY", target="categories", details=f"Deleted category {category.name}")
    db.add(log)
    
    db.delete(category)
    db.commit()
    return None
