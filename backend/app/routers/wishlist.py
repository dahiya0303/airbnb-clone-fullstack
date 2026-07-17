from typing import List

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Listing, User, Wishlist
from ..schemas import WishlistCreate, WishlistOut


router = APIRouter(
    prefix="/api/wishlist",
    tags=["Wishlist"],
)


@router.get(
    "/{user_id}",
    response_model=List[WishlistOut],
)
def get_user_wishlist(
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
        db.query(Wishlist)
        .options(
            selectinload(Wishlist.listing).selectinload(Listing.images)
        )
        .filter(Wishlist.user_id == user_id)
        .order_by(Wishlist.created_at.desc())
        .all()
    )


@router.post(
    "",
    response_model=WishlistOut,
    status_code=status.HTTP_201_CREATED,
)
def add_to_wishlist(
    data: WishlistCreate,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == data.user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )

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
            detail="Listing not found.",
        )

    existing_item = (
        db.query(Wishlist)
        .filter(
            Wishlist.user_id == data.user_id,
            Wishlist.listing_id == data.listing_id,
        )
        .first()
    )

    if existing_item:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This listing is already in the wishlist.",
        )

    wishlist_item = Wishlist(
        user_id=data.user_id,
        listing_id=data.listing_id,
    )

    db.add(wishlist_item)
    db.commit()
    db.refresh(wishlist_item)

    return (
        db.query(Wishlist)
        .options(
            selectinload(Wishlist.listing).selectinload(Listing.images)
        )
        .filter(Wishlist.id == wishlist_item.id)
        .first()
    )


@router.delete(
    "/{user_id}/{listing_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_from_wishlist(
    user_id: int,
    listing_id: int,
    db: Session = Depends(get_db),
):
    wishlist_item = (
        db.query(Wishlist)
        .filter(
            Wishlist.user_id == user_id,
            Wishlist.listing_id == listing_id,
        )
        .first()
    )

    if not wishlist_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wishlist item not found.",
        )

    db.delete(wishlist_item)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)