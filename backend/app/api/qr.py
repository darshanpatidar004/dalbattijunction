from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from datetime import datetime
from backend.app.database.connection import get_db
from backend.app.models.models import Table, User, AuditLog
from backend.app.api.deps import require_role, get_current_user
from backend.app.utils.qr import generate_qr_code

router = APIRouter(prefix="/qr", tags=["QR Code System"])

@router.post("/generate", dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def generate_custom_qr(
    target_url: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generates a QR code for a custom URL.
    """
    filename = f"custom_{int(datetime.utcnow().timestamp())}.png"
    public_path = generate_qr_code(target_url, filename)
    
    # Audit log
    log = AuditLog(
        user_id=current_user.id,
        action="GENERATE_QR",
        target="qr",
        details=f"Generated custom QR code for URL: {target_url}"
    )
    db.add(log)
    db.commit()
    
    return {"qr_image_url": public_path}

@router.get("/table/{table_id}", dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def get_table_qr(
    table_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generates a QR code for a specific dining table.
    The QR points to the frontend menu page with table query param.
    """
    table = db.query(Table).filter(Table.id == table_id).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
        
    # Get frontend host (defaults to request origin, or localhost:5173 if header missing)
    origin = request.headers.get("origin")
    if not origin:
        origin = f"{request.url.scheme}://{request.url.netloc}"
        # If API is running on 8000, guess frontend is on 5173 in local dev
        if ":8000" in origin:
            origin = origin.replace(":8000", ":5173")
            
    target_url = f"{origin}/menu?table_id={table.id}"
    filename = f"table_{table.id}.png"
    
    public_path = generate_qr_code(target_url, filename)
    
    # Audit log
    log = AuditLog(
        user_id=current_user.id,
        action="GENERATE_TABLE_QR",
        target="tables",
        details=f"Generated QR code for Table ID {table.id} pointing to {target_url}"
    )
    db.add(log)
    db.commit()
    
    return {
        "table_id": table.id,
        "table_number": table.number,
        "target_url": target_url,
        "qr_image_url": public_path
    }

@router.get("/menu-general", dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def get_general_menu_qr(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generates a general QR code pointing to the online menu page without table parameter.
    """
    origin = request.headers.get("origin")
    if not origin:
        origin = f"{request.url.scheme}://{request.url.netloc}"
        if ":8001" in origin:
            origin = origin.replace(":8001", ":5173")
        elif ":8000" in origin:
            origin = origin.replace(":8000", ":5173")
            
    target_url = f"{origin}/menu"
    filename = "general_menu_qr.png"
    
    public_path = generate_qr_code(target_url, filename)
    
    # Audit log
    log = AuditLog(
        user_id=current_user.id,
        action="GENERATE_GENERAL_QR",
        target="qr",
        details=f"Generated general Menu QR code pointing to {target_url}"
    )
    db.add(log)
    db.commit()
    
    return {
        "target_url": target_url,
        "qr_image_url": public_path
    }
