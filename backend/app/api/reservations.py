from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.app.database.connection import get_db
from backend.app.models.models import Reservation
from backend.app.schemas.schemas import ReservationCreate, ReservationResponse
from backend.app.api.deps import get_current_user

router = APIRouter(prefix="/reservations", tags=["Reservations"])

@router.post("", response_model=ReservationResponse)
def create_reservation(payload: ReservationCreate, db: Session = Depends(get_db)):
    db_res = Reservation(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        subject=payload.subject,
        message=payload.message,
        reservation_time=payload.reservation_time,
        members=payload.members
    )
    db.add(db_res)
    db.commit()
    db.refresh(db_res)
    return db_res

@router.get("", response_model=List[ReservationResponse])
def list_reservations(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    if current_user.role not in ["Super Admin", "Manager", "Cashier"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view reservations."
        )
    
    return db.query(Reservation).order_by(Reservation.created_at.desc()).all()

@router.delete("/{reservation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reservation(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    if current_user.role not in ["Super Admin", "Manager", "Cashier"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to cancel reservations."
        )
    db_res = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not db_res:
        raise HTTPException(status_code=404, detail="Reservation not found")
    db.delete(db_res)
    db.commit()
    return None

@router.put("/{reservation_id}", response_model=ReservationResponse)
def update_reservation(
    reservation_id: int,
    payload: ReservationCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    if current_user.role not in ["Super Admin", "Manager", "Cashier"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to update reservations."
        )
    db_res = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not db_res:
        raise HTTPException(status_code=404, detail="Reservation not found")
    
    db_res.name = payload.name
    db_res.email = payload.email
    db_res.phone = payload.phone
    db_res.subject = payload.subject
    db_res.message = payload.message
    db_res.reservation_time = payload.reservation_time
    db_res.members = payload.members
    
    db.commit()
    db.refresh(db_res)
    return db_res
