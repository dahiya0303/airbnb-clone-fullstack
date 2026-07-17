from datetime import date, timedelta

from .database import Base, SessionLocal, engine
from .models import (
    Amenity,
    Booking,
    Listing,
    ListingImage,
    Review,
    User,
)


def make_images(urls):
    return [
        ListingImage(image_url=url, display_order=index)
        for index, url in enumerate(urls)
    ]


def make_booking(listing, guest, check_in, nights, guests, code):
    check_out = check_in + timedelta(days=nights)
    stay_amount = listing.price_per_night * nights
    service_fee = round(stay_amount * 0.12, 2)
    total_amount = stay_amount + listing.cleaning_fee + service_fee

    return Booking(
        listing_id=listing.id,
        guest_id=guest.id,
        check_in=check_in,
        check_out=check_out,
        guest_count=guests,
        nightly_amount=stay_amount,
        cleaning_fee=listing.cleaning_fee,
        service_fee=service_fee,
        total_amount=total_amount,
        status="confirmed",
        confirmation_code=code,
    )


def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        if db.query(User).first():
            print("Database already contains sample data. Seeding skipped.")
            return

        # -------------------------
        # Users
        # -------------------------

        host_one = User(
            name="Riya Sharma",
            email="riya.host@example.com",
            role="host",
            avatar_url="https://i.pravatar.cc/200?img=47",
            bio="Travel enthusiast and experienced Airbnb host.",
            is_superhost=True,
        )

        host_two = User(
            name="Arjun Mehta",
            email="arjun.host@example.com",
            role="host",
            avatar_url="https://i.pravatar.cc/200?img=12",
            bio="I enjoy welcoming travellers from around the world.",
            is_superhost=False,
        )

        guest_one = User(
            name="Aman Dahiya",
            email="aman.guest@example.com",
            role="guest",
            avatar_url="https://i.pravatar.cc/200?img=11",
        )

        guest_two = User(
            name="Neha Verma",
            email="neha.guest@example.com",
            role="guest",
            avatar_url="https://i.pravatar.cc/200?img=32",
        )

        db.add_all([host_one, host_two, guest_one, guest_two])
        db.flush()

        # -------------------------
        # Amenities
        # -------------------------

        amenity_data = [
            ("WiFi", "wifi"),
            ("Kitchen", "cooking-pot"),
            ("Air conditioning", "snowflake"),
            ("Free parking", "car"),
            ("Swimming pool", "waves"),
            ("Mountain view", "mountain"),
            ("Beach access", "umbrella"),
            ("Workspace", "laptop"),
            ("Television", "tv"),
            ("Washing machine", "washing-machine"),
            ("Breakfast", "coffee"),
            ("Pet friendly", "paw-print"),
        ]

        amenities = {}

        for name, icon in amenity_data:
            amenity = Amenity(name=name, icon=icon)
            amenities[name] = amenity
            db.add(amenity)

        db.flush()

        # -------------------------
        # Listings
        # -------------------------

        listings = [
            Listing(
                host_id=host_one.id,
                title="Luxury Beach Villa with Private Pool",
                description=(
                    "A beautiful private villa near the beach with a swimming "
                    "pool, spacious rooms and a peaceful outdoor sitting area."
                ),
                location="Candolim Beach",
                city="Goa",
                country="India",
                property_type="Villa",
                price_per_night=7500,
                cleaning_fee=900,
                max_guests=6,
                bedrooms=3,
                beds=4,
                bathrooms=3,
                rating=4.92,
                review_count=2,
                amenities=[
                    amenities["WiFi"],
                    amenities["Kitchen"],
                    amenities["Air conditioning"],
                    amenities["Swimming pool"],
                    amenities["Beach access"],
                    amenities["Free parking"],
                ],
                images=make_images(
                    [
                        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
                        "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2",
                    ]
                ),
            ),
            Listing(
                host_id=host_one.id,
                title="Cosy Mountain Cabin with Scenic Views",
                description=(
                    "A warm wooden cabin surrounded by mountains and pine "
                    "trees, ideal for a peaceful family holiday."
                ),
                location="Old Manali",
                city="Manali",
                country="India",
                property_type="Cabin",
                price_per_night=4200,
                cleaning_fee=500,
                max_guests=4,
                bedrooms=2,
                beds=2,
                bathrooms=1,
                rating=4.85,
                review_count=1,
                amenities=[
                    amenities["WiFi"],
                    amenities["Kitchen"],
                    amenities["Mountain view"],
                    amenities["Free parking"],
                    amenities["Pet friendly"],
                ],
                images=make_images(
                    [
                        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b",
                        "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8",
                    ]
                ),
            ),
            Listing(
                host_id=host_two.id,
                title="Traditional Heritage Haveli Stay",
                description=(
                    "Experience the charm of Rajasthan in a restored heritage "
                    "haveli featuring traditional architecture and modern comfort."
                ),
                location="Pink City",
                city="Jaipur",
                country="India",
                property_type="Heritage home",
                price_per_night=5300,
                cleaning_fee=650,
                max_guests=5,
                bedrooms=2,
                beds=3,
                bathrooms=2,
                rating=4.78,
                review_count=1,
                amenities=[
                    amenities["WiFi"],
                    amenities["Air conditioning"],
                    amenities["Breakfast"],
                    amenities["Television"],
                    amenities["Free parking"],
                ],
                images=make_images(
                    [
                        "https://images.unsplash.com/photo-1564501049412-61c2a3083791",
                        "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa",
                    ]
                ),
            ),
            Listing(
                host_id=host_two.id,
                title="Modern Sea View Apartment",
                description=(
                    "A modern apartment with a beautiful sea view, comfortable "
                    "living area and easy access to major Mumbai attractions."
                ),
                location="Bandra West",
                city="Mumbai",
                country="India",
                property_type="Apartment",
                price_per_night=6800,
                cleaning_fee=700,
                max_guests=4,
                bedrooms=2,
                beds=2,
                bathrooms=2,
                rating=4.89,
                review_count=1,
                amenities=[
                    amenities["WiFi"],
                    amenities["Kitchen"],
                    amenities["Air conditioning"],
                    amenities["Workspace"],
                    amenities["Television"],
                    amenities["Washing machine"],
                ],
                images=make_images(
                    [
                        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
                        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
                    ]
                ),
            ),
            Listing(
                host_id=host_one.id,
                title="Romantic Lake View Suite",
                description=(
                    "An elegant suite overlooking the lake, designed for couples "
                    "looking for a calm and memorable stay in Udaipur."
                ),
                location="Lake Pichola",
                city="Udaipur",
                country="India",
                property_type="Suite",
                price_per_night=5900,
                cleaning_fee=600,
                max_guests=2,
                bedrooms=1,
                beds=1,
                bathrooms=1,
                rating=4.95,
                review_count=1,
                amenities=[
                    amenities["WiFi"],
                    amenities["Air conditioning"],
                    amenities["Breakfast"],
                    amenities["Television"],
                ],
                images=make_images(
                    [
                        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
                        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
                    ]
                ),
            ),
            Listing(
                host_id=host_two.id,
                title="Peaceful Riverside Cottage",
                description=(
                    "A quiet cottage close to the river, yoga centres and walking "
                    "trails, suitable for guests seeking relaxation."
                ),
                location="Tapovan",
                city="Rishikesh",
                country="India",
                property_type="Cottage",
                price_per_night=3600,
                cleaning_fee=450,
                max_guests=3,
                bedrooms=1,
                beds=2,
                bathrooms=1,
                rating=4.73,
                review_count=1,
                amenities=[
                    amenities["WiFi"],
                    amenities["Kitchen"],
                    amenities["Mountain view"],
                    amenities["Breakfast"],
                    amenities["Pet friendly"],
                ],
                images=make_images(
                    [
                        "https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
                        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
                    ]
                ),
            ),
            Listing(
                host_id=host_one.id,
                title="Stylish Loft near Tech Parks",
                description=(
                    "A bright and stylish loft with a dedicated workspace, fast "
                    "internet and convenient access to Bengaluru technology parks."
                ),
                location="Indiranagar",
                city="Bengaluru",
                country="India",
                property_type="Loft",
                price_per_night=4800,
                cleaning_fee=500,
                max_guests=3,
                bedrooms=1,
                beds=2,
                bathrooms=1,
                rating=4.81,
                review_count=1,
                amenities=[
                    amenities["WiFi"],
                    amenities["Kitchen"],
                    amenities["Air conditioning"],
                    amenities["Workspace"],
                    amenities["Washing machine"],
                ],
                images=make_images(
                    [
                        "https://images.unsplash.com/photo-1494526585095-c41746248156",
                        "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea",
                    ]
                ),
            ),
            Listing(
                host_id=host_two.id,
                title="Premium Apartment in Central Delhi",
                description=(
                    "A spacious premium apartment in central Delhi with modern "
                    "interiors and convenient access to metro stations."
                ),
                location="Connaught Place",
                city="Delhi",
                country="India",
                property_type="Apartment",
                price_per_night=6200,
                cleaning_fee=700,
                max_guests=5,
                bedrooms=2,
                beds=3,
                bathrooms=2,
                rating=4.76,
                review_count=1,
                amenities=[
                    amenities["WiFi"],
                    amenities["Kitchen"],
                    amenities["Air conditioning"],
                    amenities["Workspace"],
                    amenities["Television"],
                    amenities["Free parking"],
                ],
                images=make_images(
                    [
                        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
                        "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3",
                    ]
                ),
            ),
        ]

        db.add_all(listings)
        db.flush()

        # -------------------------
        # Reviews
        # -------------------------

        reviews = [
            Review(
                listing_id=listings[0].id,
                user_id=guest_one.id,
                rating=5,
                comment="Beautiful villa, clean rooms and an excellent location.",
            ),
            Review(
                listing_id=listings[0].id,
                user_id=guest_two.id,
                rating=5,
                comment="The private pool and beach access were amazing.",
            ),
            Review(
                listing_id=listings[1].id,
                user_id=guest_two.id,
                rating=5,
                comment="Peaceful cabin with wonderful mountain views.",
            ),
            Review(
                listing_id=listings[2].id,
                user_id=guest_one.id,
                rating=5,
                comment="A memorable heritage experience in Jaipur.",
            ),
            Review(
                listing_id=listings[3].id,
                user_id=guest_two.id,
                rating=5,
                comment="Great apartment with a lovely view and helpful host.",
            ),
            Review(
                listing_id=listings[4].id,
                user_id=guest_one.id,
                rating=5,
                comment="Perfect location for a relaxing Udaipur trip.",
            ),
            Review(
                listing_id=listings[5].id,
                user_id=guest_two.id,
                rating=4,
                comment="Quiet, comfortable and close to nature.",
            ),
            Review(
                listing_id=listings[6].id,
                user_id=guest_one.id,
                rating=5,
                comment="Excellent workspace and very fast WiFi.",
            ),
            Review(
                listing_id=listings[7].id,
                user_id=guest_two.id,
                rating=5,
                comment="Clean apartment and very convenient location.",
            ),
        ]

        db.add_all(reviews)

        # -------------------------
        # Existing bookings
        # -------------------------

        today = date.today()

        bookings = [
            make_booking(
                listings[0],
                guest_one,
                today + timedelta(days=10),
                3,
                2,
                "AIR-GOA-1001",
            ),
            make_booking(
                listings[1],
                guest_two,
                today + timedelta(days=18),
                4,
                3,
                "AIR-MAN-1002",
            ),
            make_booking(
                listings[3],
                guest_one,
                today + timedelta(days=25),
                2,
                2,
                "AIR-MUM-1003",
            ),
        ]

        db.add_all(bookings)
        db.commit()

        print("Sample database created successfully.")
        print(f"Users: {len([host_one, host_two, guest_one, guest_two])}")
        print(f"Listings: {len(listings)}")
        print(f"Reviews: {len(reviews)}")
        print(f"Bookings: {len(bookings)}")

    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()