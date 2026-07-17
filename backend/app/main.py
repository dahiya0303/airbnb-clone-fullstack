import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models
from .database import Base, engine
from .routers import bookings, host, listings, reviews, wishlist


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Airbnb Clone API",
    description="Backend API for the Airbnb full-stack assignment",
    version="1.0.0",
)

frontend_url = os.getenv(
    "FRONTEND_URL",
    "http://localhost:3000",
).rstrip("/")

allowed_origins = list(
    dict.fromkeys(
        [
            "http://localhost:3000",
            frontend_url,
        ]
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(listings.router)
app.include_router(bookings.router)
app.include_router(wishlist.router)
app.include_router(host.router)
app.include_router(reviews.router)


@app.get("/")
def home():
    return {"message": "Airbnb Clone API is working"}


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}