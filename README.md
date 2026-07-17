# Airbnb Clone – Full-Stack Assignment

A full-stack Airbnb-style accommodation booking application built with Next.js, TypeScript, FastAPI, SQLAlchemy, and SQLite.

The application allows guests to explore properties, search and filter stays, view property details, make bookings, manage wishlists, view trips, and submit reviews. Hosts can manage listings through a dedicated dashboard.

## Features

### Guest Features

- Browse available properties
- Search by destination
- Filter by:
  - Check-in and check-out dates
  - Number of guests
  - Minimum and maximum price
  - Property type
- Property pagination
- View complete property details
- View property images and amenities
- Check unavailable booking dates
- Calculate booking price
- Create reservations
- Prevent overlapping bookings
- View previous and upcoming trips
- Add and remove properties from wishlist
- View property reviews
- Submit a review
- Prevent duplicate reviews

### Host Features

- Host dashboard
- View host profile
- View total and active listings
- View booking statistics
- View total revenue
- View recent reservations
- Add a property
- Edit a property
- Delete a property
- View all host properties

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

## Project Structure

```text
airbnb-clone/
├── backend/
│   ├── app/
│   │   ├── routers/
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
│   │   ├── components/
│   │   ├── services/
│   │   └── types/
│   ├── .env.local
│   └── package.json
│
├── .gitignore
└── README.md