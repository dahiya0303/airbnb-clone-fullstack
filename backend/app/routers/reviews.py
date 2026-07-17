from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Listing, Review, User
from ..schemas import ReviewCreate, ReviewOut


router = APIRouter(tags=["Reviews"])


@router.get(
    "/api/listings/{listing_id}/reviews",
    response_model=List[ReviewOut],
)
def get_listing_reviews(
    listing_id: int,
    db: Session = Depends(get_db),
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()

    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    return (
        db.query(Review)
        .options(selectinload(Review.user))
        .filter(Review.listing_id == listing_id)
        .order_by(Review.created_at.desc())
        .all()
    )


@router.post(
    "/api/reviews",
    response_model=ReviewOut,
    status_code=status.HTTP_201_CREATED,
)
def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
):
    listing = db.query(Listing).filter(Listing.id == data.listing_id).first()

    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    user = db.query(User).filter(User.id == data.user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )

    existing_review = (
        db.query(Review)
        .filter(
            Review.listing_id == data.listing_id,
            Review.user_id == data.user_id,
        )
        .first()
    )

    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already reviewed this listing.",
        )

    old_count = listing.review_count or 0
    old_rating = listing.rating or 0

    new_count = old_count + 1
    new_rating = round(
        ((old_rating * old_count) + data.rating) / new_count,
        2,
    )

    review = Review(
        listing_id=data.listing_id,
        user_id=data.user_id,
        rating=data.rating,
        comment=data.comment.strip(),
    )

    listing.review_count = new_count
    listing.rating = new_rating

    db.add(review)
    db.commit()
    db.refresh(review)

    return (
        db.query(Review)
        .options(selectinload(Review.user))
        .filter(Review.id == review.id)
        .first()
    )