from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict

from backend.app.database.connection import get_db
from backend.app.models.models import WebsiteContent, User, AuditLog
from backend.app.schemas.schemas import WebsiteContentResponse, WebsiteContentUpdate
from backend.app.api.deps import require_role, get_current_user

router = APIRouter(prefix="/website", tags=["Website Content Management"])

@router.get("", response_model=List[WebsiteContentResponse])
def get_all_content(db: Session = Depends(get_db)):
    return db.query(WebsiteContent).all()

@router.get("/key-value", response_model=Dict[str, str])
def get_all_content_kv(db: Session = Depends(get_db)):
    items = db.query(WebsiteContent).all()
    return {item.key: item.value for item in items}

@router.get("/{key}", response_model=WebsiteContentResponse)
def get_content_by_key(key: str, db: Session = Depends(get_db)):
    item = db.query(WebsiteContent).filter(WebsiteContent.key == key).first()
    if not item:
        raise HTTPException(status_code=404, detail=f"Content with key '{key}' not found")
    return item

@router.put("/{key}", response_model=WebsiteContentResponse, dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def update_content_by_key(
    key: str,
    content_in: WebsiteContentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(WebsiteContent).filter(WebsiteContent.key == key).first()
    if not item:
        raise HTTPException(status_code=404, detail=f"Content with key '{key}' not found")
        
    item.value = content_in.value
    db.commit()
    db.refresh(item)
    
    # Audit log
    log = AuditLog(
        user_id=current_user.id,
        action="UPDATE_WEBSITE_CONTENT",
        target="website_content",
        details=f"Updated key '{key}' to value: '{item.value[:50]}...'"
    )
    db.add(log)
    db.commit()
    
    return item

@router.post("/batch", dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def update_batch_content(
    payload: Dict[str, str],
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    for key, value in payload.items():
        item = db.query(WebsiteContent).filter(WebsiteContent.key == key).first()
        if item:
            item.value = value
        else:
            # If a new key is provided, insert it
            new_item = WebsiteContent(key=key, value=value, description="Dynamically added via admin settings")
            db.add(new_item)
            
    db.commit()
    
    # Audit log
    log = AuditLog(
        user_id=current_user.id,
        action="UPDATE_WEBSITE_BATCH",
        target="website_content",
        details=f"Batch updated website contents: {list(payload.keys())}"
    )
    db.add(log)
    db.commit()
    
    return {"message": "Website contents updated successfully"}
