from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Booking, Listing, User


router = APIRouter(
    prefix="/api/host",
    tags=["Host Dashboard"],
)


def get_host_or_404(host_id: int, db: Session):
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

    return host


@router.get("/{host_id}/listings")
def get_host_listings(
    host_id: int,
    db: Session = Depends(get_db),
):
    get_host_or_404(host_id, db)

    listings = (
        db.query(Listing)
        .options(
            selectinload(Listing.images),
            selectinload(Listing.amenities),
        )
        .filter(Listing.host_id == host_id)
        .order_by(Listing.created_at.desc())
        .all()
    )

    return listings


@router.get("/{host_id}/dashboard")
def get_host_dashboard(
    host_id: int,
    db: Session = Depends(get_db),
):
    host = get_host_or_404(host_id, db)

    listings = (
        db.query(Listing)
        .options(selectinload(Listing.images))
        .filter(Listing.host_id == host_id)
        .order_by(Listing.created_at.desc())
        .all()
    )

    bookings = (
        db.query(Booking)
        .join(Listing, Booking.listing_id == Listing.id)
        .options(
            selectinload(Booking.listing).selectinload(Listing.images),
            selectinload(Booking.guest),
        )
        .filter(Listing.host_id == host_id)
        .order_by(Booking.created_at.desc())
        .all()
    )

    confirmed_bookings = [
        booking
        for booking in bookings
        if booking.status == "confirmed"
    ]

    total_revenue = round(
        sum(booking.total_amount for booking in confirmed_bookings),
        2,
    )

    return {
        "host": {
            "id": host.id,
            "name": host.name,
            "email": host.email,
            "avatar_url": host.avatar_url,
            "bio": host.bio,
            "is_superhost": host.is_superhost,
        },
        "statistics": {
            "total_listings": len(listings),
            "active_listings": sum(
                1 for listing in listings if listing.is_active
            ),
            "total_bookings": len(bookings),
            "confirmed_bookings": len(confirmed_bookings),
            "total_revenue": total_revenue,
        },
        "listings": listings,
        "recent_bookings": bookings[:5],
    }