from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


# -------------------------
# User schemas
# -------------------------

class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    role: str = "guest"
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    is_superhost: bool = False


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    is_superhost: bool
    created_at: datetime


# -------------------------
# Image schemas
# -------------------------

class ListingImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    image_url: str
    display_order: int


# -------------------------
# Amenity schemas
# -------------------------

class AmenityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    icon: Optional[str] = None


# -------------------------
# Listing schemas
# -------------------------

class ListingCreate(BaseModel):
    host_id: int
    title: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=20)

    location: str = Field(min_length=2, max_length=150)
    city: str = Field(min_length=2, max_length=100)
    country: str = "India"

    property_type: str = Field(min_length=2, max_length=80)
    price_per_night: float = Field(gt=0)
    cleaning_fee: float = Field(default=0, ge=0)

    max_guests: int = Field(gt=0)
    bedrooms: int = Field(ge=0)
    beds: int = Field(gt=0)
    bathrooms: float = Field(gt=0)

    image_urls: List[str] = []
    amenities: List[str] = []


class ListingUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=5, max_length=200)
    description: Optional[str] = Field(default=None, min_length=20)

    location: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None

    property_type: Optional[str] = None
    price_per_night: Optional[float] = Field(default=None, gt=0)
    cleaning_fee: Optional[float] = Field(default=None, ge=0)

    max_guests: Optional[int] = Field(default=None, gt=0)
    bedrooms: Optional[int] = Field(default=None, ge=0)
    beds: Optional[int] = Field(default=None, gt=0)
    bathrooms: Optional[float] = Field(default=None, gt=0)

    image_urls: Optional[List[str]] = None
    amenities: Optional[List[str]] = None
    is_active: Optional[bool] = None


class ListingSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    host_id: int
    title: str
    location: str
    city: str
    country: str
    property_type: str
    price_per_night: float
    max_guests: int
    bedrooms: int
    beds: int
    bathrooms: float
    rating: float
    review_count: int
    is_active: bool
    images: List[ListingImageOut] = []


class ListingDetail(ListingSummary):
    description: str
    cleaning_fee: float
    host: UserOut
    amenities: List[AmenityOut] = []
    created_at: datetime
    updated_at: datetime


# -------------------------
# Booking schemas
# -------------------------

class BookingCreate(BaseModel):
    listing_id: int
    guest_id: int
    check_in: date
    check_out: date
    guest_count: int = Field(gt=0)

    @model_validator(mode="after")
    def validate_booking_dates(self):
        if self.check_out <= self.check_in:
            raise ValueError("Check-out must be after check-in.")

        if self.check_in < date.today():
            raise ValueError("Check-in cannot be in the past.")

        return self


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    listing_id: int
    guest_id: int
    check_in: date
    check_out: date
    guest_count: int

    nightly_amount: float
    cleaning_fee: float
    service_fee: float
    total_amount: float

    status: str
    confirmation_code: str
    created_at: datetime

    listing: Optional[ListingSummary] = None


# -------------------------
# Review schemas
# -------------------------

class ReviewCreate(BaseModel):
    listing_id: int
    user_id: int
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=3, max_length=1000)


class ReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    listing_id: int
    user_id: int
    rating: int
    comment: str
    created_at: datetime
    user: Optional[UserOut] = None


# -------------------------
# Wishlist schemas
# -------------------------

class WishlistCreate(BaseModel):
    user_id: int
    listing_id: int


class WishlistOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    listing_id: int
    created_at: datetime
    listing: Optional[ListingSummary] = None