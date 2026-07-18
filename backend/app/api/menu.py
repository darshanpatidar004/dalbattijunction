from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import uuid

from backend.app.database.connection import get_db
from backend.app.models.models import MenuItem, Category, User, AuditLog
from backend.app.schemas.schemas import MenuItemResponse, MenuItemCreate, MenuItemUpdate
from backend.app.api.deps import require_role, get_current_user
from backend.app.core.config import settings

router = APIRouter(prefix="/menu", tags=["Menu Management"])

# Security and file validation constraints
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}

@router.get("", response_model=List[MenuItemResponse])
def list_menu_items(
    category_id: Optional[int] = None,
    is_available: Optional[bool] = None,
    is_featured: Optional[bool] = None,
    query: Optional[str] = None,
    db: Session = Depends(get_db)
):
    stmt = db.query(MenuItem)
    
    if category_id is not None:
        stmt = stmt.filter(MenuItem.category_id == category_id)
    if is_available is not None:
        stmt = stmt.filter(MenuItem.is_available == is_available)
    if is_featured is not None:
        stmt = stmt.filter(MenuItem.is_featured == is_featured)
    if query:
        stmt = stmt.filter(
            (MenuItem.name.ilike(f"%{query}%")) | 
            (MenuItem.description.ilike(f"%{query}%"))
        )
        
    items = stmt.all()
    
    # Map category names for UI friendliness
    response = []
    for item in items:
        resp = MenuItemResponse.model_validate(item)
        category = db.query(Category).filter(Category.id == item.category_id).first()
        resp.category_name = category.name if category else "Uncategorized"
        response.append(resp)
        
    return response

@router.get("/{item_id}", response_model=MenuItemResponse)
def get_menu_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
        
    resp = MenuItemResponse.model_validate(item)
    category = db.query(Category).filter(Category.id == item.category_id).first()
    resp.category_name = category.name if category else "Uncategorized"
    return resp

@router.post("", response_model=MenuItemResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def create_menu_item(
    item_in: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify category exists
    category = db.query(Category).filter(Category.id == item_in.category_id).first()
    if not category:
        raise HTTPException(status_code=400, detail="Invalid Category ID")
        
    item = MenuItem(**item_in.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    
    # Log audit
    log = AuditLog(user_id=current_user.id, action="CREATE_MENU_ITEM", target="menu_items", details=f"Created menu item {item.name}")
    db.add(log)
    db.commit()
    
    resp = MenuItemResponse.model_validate(item)
    resp.category_name = category.name
    return resp

@router.put("/{item_id}", response_model=MenuItemResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def update_menu_item(
    item_id: int,
    item_in: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
        
    update_data = item_in.model_dump(exclude_unset=True)
    
    if "category_id" in update_data:
        category = db.query(Category).filter(Category.id == update_data["category_id"]).first()
        if not category:
            raise HTTPException(status_code=400, detail="Invalid Category ID")
            
    for field, value in update_data.items():
        setattr(item, field, value)
        
    db.commit()
    db.refresh(item)
    
    # Log audit
    log = AuditLog(user_id=current_user.id, action="UPDATE_MENU_ITEM", target="menu_items", details=f"Updated menu item ID {item.id}")
    db.add(log)
    db.commit()
    
    resp = MenuItemResponse.model_validate(item)
    category = db.query(Category).filter(Category.id == item.category_id).first()
    resp.category_name = category.name if category else "Uncategorized"
    return resp

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def delete_menu_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
        
    # Log audit
    log = AuditLog(user_id=current_user.id, action="DELETE_MENU_ITEM", target="menu_items", details=f"Deleted menu item {item.name}")
    db.add(log)
    
    db.delete(item)
    db.commit()
    return None

@router.post("/upload-image", dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
async def upload_image(file: UploadFile = File(...)):
    # 1. Validate file extension
    _, ext = os.path.splitext(file.filename.lower())
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400, 
            detail=f"Unsupported file format. Supported formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )
        
    # 2. Validate file size (chunk read)
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File is too large. Max size is 5MB")
        
    # Reset read pointer
    await file.seek(0)
    
    # 3. Create unique filename
    unique_filename = f"{uuid.uuid4()}{ext}"
    
    # Ensure upload folder exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # Save file
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    with open(file_path, "wb") as f:
        f.write(contents)
        
    # Return access URL path
    return {"image_url": f"/uploads/{unique_filename}"}
