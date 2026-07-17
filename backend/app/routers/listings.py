from typing import List, Optional

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    Response,
    status,
)
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Amenity, Listing, ListingImage, User
from ..schemas import (
    ListingCreate,
    ListingDetail,
    ListingSummary,
    ListingUpdate,
)

router = APIRouter(
    prefix="/api/listings",
    tags=["Listings"],
)


def get_listing_or_404(listing_id: int, db: Session):
    listing = (
        db.query(Listing)
        .options(
            selectinload(Listing.images),
            selectinload(Listing.amenities),
            selectinload(Listing.host),
        )
        .filter(Listing.id == listing_id)
        .first()
    )

    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    return listing


def get_amenities(names: List[str], db: Session):
    selected = []

    for name in names:
        clean_name = name.strip()

        if not clean_name:
            continue

        amenity = (
            db.query(Amenity)
            .filter(func.lower(Amenity.name) == clean_name.lower())
            .first()
        )

        if not amenity:
            amenity = Amenity(name=clean_name)
            db.add(amenity)

        selected.append(amenity)

    return selected


@router.get(
    "",
    response_model=List[ListingSummary],
)
def get_listings(
    location: Optional[str] = None,
    min_price: Optional[float] = Query(default=None, ge=0),
    max_price: Optional[float] = Query(default=None, ge=0),
    property_type: Optional[str] = None,
    guests: Optional[int] = Query(default=None, ge=1),
    amenity: Optional[str] = None,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=8, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Listing)
        .options(selectinload(Listing.images))
        .filter(Listing.is_active.is_(True))
    )

    if location:
        search = f"%{location.strip()}%"

        query = query.filter(
            or_(
                Listing.location.ilike(search),
                Listing.city.ilike(search),
                Listing.country.ilike(search),
            )
        )

    if min_price is not None:
        query = query.filter(Listing.price_per_night >= min_price)

    if max_price is not None:
        query = query.filter(Listing.price_per_night <= max_price)

    if property_type:
        query = query.filter(
            Listing.property_type.ilike(property_type.strip())
        )

    if guests is not None:
        query = query.filter(Listing.max_guests >= guests)

    if amenity:
        query = (
            query.join(Listing.amenities)
            .filter(Amenity.name.ilike(amenity.strip()))
            .distinct()
        )

    offset = (page - 1) * limit

    return (
        query.order_by(Listing.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


@router.get(
    "/{listing_id}",
    response_model=ListingDetail,
)
def get_listing(
    listing_id: int,
    db: Session = Depends(get_db),
):
    return get_listing_or_404(listing_id, db)


@router.post(
    "",
    response_model=ListingDetail,
    status_code=status.HTTP_201_CREATED,
)
def create_listing(
    data: ListingCreate,
    db: Session = Depends(get_db),
):
    host = db.query(User).filter(User.id == data.host_id).first()

    if not host:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Host not found.",
        )

    if host.role != "host":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The selected user is not a host.",
        )

    values = data.model_dump(
        exclude={"image_urls", "amenities"}
    )

    listing = Listing(**values)

    listing.images = [
        ListingImage(
            image_url=url.strip(),
            display_order=index,
        )
        for index, url in enumerate(data.image_urls)
        if url.strip()
    ]

    listing.amenities = get_amenities(data.amenities, db)

    db.add(listing)
    db.commit()

    return get_listing_or_404(listing.id, db)


@router.put(
    "/{listing_id}",
    response_model=ListingDetail,
)
def update_listing(
    listing_id: int,
    data: ListingUpdate,
    host_id: int = Query(..., description="Owner host ID"),
    db: Session = Depends(get_db),
):
    listing = get_listing_or_404(listing_id, db)

    if listing.host_id != host_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot edit another host's listing.",
        )

    values = data.model_dump(exclude_unset=True)

    image_urls = values.pop("image_urls", None)
    amenity_names = values.pop("amenities", None)

    for field, value in values.items():
        setattr(listing, field, value)

    if image_urls is not None:
        listing.images.clear()

        listing.images.extend(
            ListingImage(
                image_url=url.strip(),
                display_order=index,
            )
            for index, url in enumerate(image_urls)
            if url.strip()
        )

    if amenity_names is not None:
        listing.amenities = get_amenities(amenity_names, db)

    db.commit()

    return get_listing_or_404(listing.id, db)


@router.delete(
    "/{listing_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_listing(
    listing_id: int,
    host_id: int = Query(..., description="Owner host ID"),
    db: Session = Depends(get_db),
):
    listing = get_listing_or_404(listing_id, db)

    if listing.host_id != host_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot delete another host's listing.",
        )

    db.delete(listing)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)