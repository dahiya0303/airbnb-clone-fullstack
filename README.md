# Airbnb Clone – Full-Stack Assignment

A full-stack Airbnb-style accommodation booking application built with Next.js, TypeScript, FastAPI, SQLAlchemy and SQLite.

The application allows guests to explore properties, search and filter stays, view complete listing details, make bookings, manage wishlists, view trips and submit reviews. Hosts can create and manage listings through a dedicated dashboard.

## Live Application

- **Frontend:** https://airbnb-clone-frontend-pied-six.vercel.app
- **Backend API:** https://airbnb-clone-api-zjca.onrender.com
- **Swagger API Documentation:** https://airbnb-clone-api-zjca.onrender.com/docs
- **GitHub Repository:** https://github.com/dahiya0303/airbnb-clone-fullstack

> The free Render backend may take several seconds to wake up after a period of inactivity.

## Features

### Guest Features

- Browse available properties
- Search properties by destination
- Filter properties by:
  - Check-in and check-out dates
  - Number of guests
  - Minimum and maximum price
  - Property type
- Property pagination
- View complete property details
- View property images and amenities
- Check unavailable booking dates
- Select booking dates and guest count
- Automatic booking-price calculation
- Mock checkout and booking confirmation
- Prevent overlapping bookings
- View previous and upcoming trips
- Add properties to a wishlist
- Remove properties from a wishlist
- View listing reviews
- Submit a review
- Prevent duplicate reviews

### Host Features

- Host dashboard
- View host profile
- View total and active listings
- View booking statistics
- View confirmed bookings
- View total revenue
- View recent reservations
- Create a property
- Edit a property
- Delete a property
- View all properties owned by the host

## Application Screenshots

Create a folder named `screenshots` in the project root and place the screenshots using the filenames shown below.

### Home and Property Search

![Home page](screenshots/home.png)

### Listing Details and Photo Gallery

![Listing details](screenshots/listing-details.png)

### Booking and Price Breakdown

![Booking flow](screenshots/booking.png)

### Host Dashboard

![Host dashboard](screenshots/host-dashboard.png)

### Add Property

![Add property form](screenshots/add-property.png)

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios

### Backend

- FastAPI
- Python
- SQLAlchemy
- Pydantic
- SQLite
- Uvicorn

### Deployment

- Vercel for the frontend
- Render for the backend
- GitHub for source-code hosting and version control

## Architecture Overview

The application follows a client-server architecture.

1. The Next.js frontend displays the user interface and handles user interactions.
2. Axios sends HTTP requests from the frontend to the FastAPI backend.
3. FastAPI routers process requests for listings, bookings, wishlists, reviews and host operations.
4. Pydantic schemas validate request and response data.
5. SQLAlchemy manages database operations and model relationships.
6. SQLite stores the application data.

```text
Next.js Frontend
        |
      Axios
        |
        v
 FastAPI REST API
        |
   SQLAlchemy ORM
        |
        v
      SQLite
```

## Project Structure

```text
airbnb-clone/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── bookings.py
│   │   │   ├── host.py
│   │   │   ├── listings.py
│   │   │   ├── reviews.py
│   │   │   └── wishlist.py
│   │   ├── __init__.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── seed.py
│   ├── .env
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── host/
│   │   │   ├── listings/
│   │   │   ├── trips/
│   │   │   └── wishlist/
│   │   ├── components/
│   │   ├── services/
│   │   └── types/
│   ├── .env.local
│   └── package.json
│
├── screenshots/
├── .gitignore
└── README.md
```

## Main Pages

| Page | Route |
|---|---|
| Home and property search | `/` |
| Listing search results | `/listings` |
| Listing details | `/listings/[id]` |
| My Trips | `/trips` |
| Wishlist | `/wishlist` |
| Host dashboard | `/host` |
| Add property | `/host/add-property` |
| Edit property | `/host/edit-property/[id]` |

## Database Schema

The SQLite database contains the following entities:

- Users
- Listings
- Listing images
- Amenities
- Listing-amenity associations
- Bookings
- Reviews
- Wishlists

### Main Relationships

- One user can own multiple listings.
- One user can create multiple bookings.
- One listing can have multiple images.
- Listings and amenities have a many-to-many relationship.
- One listing can have multiple bookings.
- One listing can have multiple reviews.
- Users and listings are connected through wishlist records.
- A user cannot add the same listing to the wishlist twice.
- A user cannot submit multiple reviews for the same listing.
- Confirmed bookings block their corresponding date ranges.

## API Overview

Interactive API documentation is available at:

```text
https://airbnb-clone-api-zjca.onrender.com/docs
```

### General

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check whether the API is working |
| GET | `/api/health` | Backend health check |

### Listings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/listings` | Get and filter listings |
| POST | `/api/listings` | Create a listing |
| GET | `/api/listings/{listing_id}` | Get one listing |
| PUT | `/api/listings/{listing_id}` | Update a listing |
| DELETE | `/api/listings/{listing_id}` | Delete a listing |
| GET | `/api/listings/{listing_id}/availability` | Get unavailable dates |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings/user/{user_id}` | Get bookings made by a guest |
| GET | `/api/bookings/host/{host_id}` | Get bookings received by a host |

### Wishlist

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/wishlist/{user_id}` | Get a user's wishlist |
| POST | `/api/wishlist` | Add a listing to the wishlist |
| DELETE | `/api/wishlist/{user_id}/{listing_id}` | Remove a listing |

### Reviews

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/listings/{listing_id}/reviews` | Get listing reviews |
| POST | `/api/reviews` | Submit a review |

### Host Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/host/{host_id}/listings` | Get listings owned by a host |
| GET | `/api/host/{host_id}/dashboard` | Get dashboard statistics |

## Local Installation

### Prerequisites

Install the following software:

- Node.js
- npm
- Python
- Git

## Backend Setup

Open a terminal in the project directory:

```powershell
cd backend
```

Create a Python virtual environment:

```powershell
python -m venv .venv
```

Activate it in PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the backend packages:

```powershell
python -m pip install -r requirements.txt
```

Create a `.env` file inside the `backend` folder:

```env
DATABASE_URL=sqlite:///./airbnb.db
FRONTEND_URL=http://localhost:3000
```

Create and seed the sample database:

```powershell
python -m app.seed
```

Start the FastAPI backend:

```powershell
python -m uvicorn app.main:app --reload
```

The backend will run at:

```text
http://127.0.0.1:8000
```

Swagger documentation will be available at:

```text
http://127.0.0.1:8000/docs
```

## Frontend Setup

Open another terminal:

```powershell
cd frontend
```

Install the frontend packages:

```powershell
npm install
```

Create a `.env.local` file inside the `frontend` folder:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the frontend development server:

```powershell
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

## Production Build

Create an optimized production build:

```powershell
npm run build
```

Run the production build locally:

```powershell
npm run start
```

## Sample Users

The application uses seeded users to demonstrate guest and host functionality.

| User ID | Role |
|---:|---|
| 1 | Primary host |
| 2 | Secondary host |
| 3 | Guest |
| 4 | Guest |

## Validation and Business Rules

The backend validates:

- Existing users and listings
- Valid check-in and check-out dates
- Check-out after check-in
- Guest capacity
- Listing availability
- Overlapping booking dates
- Duplicate wishlist entries
- Duplicate user reviews
- Host ownership during listing updates and deletion

## Assumptions

- Authentication is mocked using seeded user IDs.
- Payment processing is mocked.
- No real money is charged.
- Property images use external image URLs.
- SQLite is used as the assignment database.
- The application represents guest and host roles using seeded users.
- Messaging and identity verification are outside the implemented scope.
- The free Render backend can take several seconds to wake after inactivity.
- SQLite data may reset after a Render redeployment because the free filesystem is temporary.

## Future Improvements

- Complete user authentication and authorization
- Real payment-gateway integration
- Cloud image upload and storage
- Interactive maps
- Email booking confirmations
- Booking cancellation
- Additional category filters
- PostgreSQL production database
- Automated frontend and backend tests
- Dark mode
- Fully optimized mobile layout

## Author

**Aman Dahiya**