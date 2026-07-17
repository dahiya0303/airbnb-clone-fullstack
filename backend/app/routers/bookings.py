from datetime import date
from typing import List
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Booking, Listing, User
from ..schemas import BookingCreate, BookingOut


router = APIRouter(tags=["Bookings"])


def get_booking_with_listing(booking_id: int, db: Session):
    return (
        db.query(Booking)
        .options(
            selectinload(Booking.listing).selectinload(Listing.images)
        )
        .filter(Booking.id == booking_id)
        .first()
    )


@router.post(
    "/api/bookings",
    response_model=BookingOut,
    status_code=status.HTTP_201_CREATED,
)
def create_booking(
    data: BookingCreate,
    db: Session = Depends(get_db),
):
    listing = (
        db.query(Listing)
        .filter(
            Listing.id == data.listing_id,
            Listing.is_active.is_(True),
        )
        .first()
    )

    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found or unavailable.",
        )

    guest = db.query(User).filter(User.id == data.guest_id).first()

    if not guest:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Guest not found.",
        )

    if data.guest_count > listing.max_guests:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"This property allows a maximum of "
                f"{listing.max_guests} guests."
            ),
        )

    overlapping_booking = (
        db.query(Booking)
        .filter(
            Booking.listing_id == data.listing_id,
            Booking.status != "cancelled",
            Booking.check_in < data.check_out,
            Booking.check_out > data.check_in,
        )
        .first()
    )

    if overlapping_booking:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="The selected dates are not available.",
        )

    number_of_nights = (data.check_out - data.check_in).days

    nightly_amount = round(
        listing.price_per_night * number_of_nights,
        2,
    )

    cleaning_fee = round(listing.cleaning_fee, 2)
    service_fee = round(nightly_amount * 0.12, 2)

    total_amount = round(
        nightly_amount + cleaning_fee + service_fee,
        2,
    )

    confirmation_code = f"AIR-{uuid4().hex[:8].upper()}"

    booking = Booking(
        listing_id=data.listing_id,
        guest_id=data.guest_id,
        check_in=data.check_in,
        check_out=data.check_out,
        guest_count=data.guest_count,
        nightly_amount=nightly_amount,
        cleaning_fee=cleaning_fee,
        service_fee=service_fee,
        total_amount=total_amount,
        status="confirmed",
        confirmation_code=confirmation_code,
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return get_booking_with_listing(booking.id, db)


@router.get(
    "/api/bookings/user/{user_id}",
    response_model=List[BookingOut],
)
def get_user_bookings(
    user_id: int,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )

    return (
        db.query(Booking)
        .options(
            selectinload(Booking.listing).selectinload(Listing.images)
        )
        .filter(Booking.guest_id == user_id)
        .order_by(Booking.check_in.asc())
        .all()
    )


@router.get(
    "/api/bookings/host/{host_id}",
    response_model=List[BookingOut],
)
def get_host_bookings(
    host_id: int,
    db: Session = Depends(get_db),
):
    host = (
        db.query(User)
        .filter(
            User.id == host_id,
            User.role == "host",
        )
        .first()
    )

    if not host:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Host not found.",
        )

    return (
        db.query(Booking)
        .join(Listing, Booking.listing_id == Listing.id)
        .options(
            selectinload(Booking.listing).selectinload(Listing.images)
        )
        .filter(Listing.host_id == host_id)
        .order_by(Booking.check_in.asc())
        .all()
    )


@router.get("/api/listings/{listing_id}/availability")
def get_listing_availability(
    listing_id: int,
    db: Session = Depends(get_db),
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()

    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    bookings = (
        db.query(Booking)
        .filter(
            Booking.listing_id == listing_id,
            Booking.status != "cancelled",
            Booking.check_out >= date.today(),
        )
        .order_by(Booking.check_in.asc())
        .all()
    )

    unavailable_ranges = [
        {
            "check_in": booking.check_in,
            "check_out": booking.check_out,
        }
        for booking in bookings
    ]

    return {
        "listing_id": listing_id,
        "unavailable_ranges": unavailable_ranges,
    }