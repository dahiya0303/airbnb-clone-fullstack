import axios from "axios";

import type {
  AvailabilityResponse,
  Booking,
  BookingPayload,
  HostDashboard,
  Listing,
  ListingCreatePayload,
  ListingFilters,
  ListingUpdatePayload,
  Review,
  ReviewCreatePayload,
  WishlistItem, 
} from "@/types";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

export async function getListings(
  filters?: ListingFilters,
): Promise<Listing[]> {
  const response = await api.get<Listing[]>(
    "/api/listings",
    {
      params: filters,
    },
  );

  return response.data;
}

export async function getListing(
  listingId: number,
): Promise<Listing> {
  const response = await api.get<Listing>(
    `/api/listings/${listingId}`,
  );

  return response.data;
}

export async function getListingAvailability(
  listingId: number,
): Promise<AvailabilityResponse> {
  const response = await api.get<AvailabilityResponse>(
    `/api/listings/${listingId}/availability`,
  );

  return response.data;
}

export async function createBooking(
  booking: BookingPayload,
): Promise<Booking> {
  const response = await api.post<Booking>(
    "/api/bookings",
    booking,
  );

  return response.data;
}

export async function getUserBookings(
  userId: number,
): Promise<Booking[]> {
  const response = await api.get<Booking[]>(
    `/api/bookings/user/${userId}`,
  );

  return response.data;
}

export async function getUserWishlist(
  userId: number,
): Promise<WishlistItem[]> {
  const response = await api.get<WishlistItem[]>(
    `/api/wishlist/${userId}`,
  );

  return response.data;
}

export async function addToWishlist(
  userId: number,
  listingId: number,
): Promise<WishlistItem> {
  const response = await api.post<WishlistItem>(
    "/api/wishlist",
    {
      user_id: userId,
      listing_id: listingId,
    },
  );

  return response.data;
}

export async function removeFromWishlist(
  userId: number,
  listingId: number,
): Promise<void> {
  await api.delete(
    `/api/wishlist/${userId}/${listingId}`,
  );
}

export async function getHostDashboard(
  hostId: number,
): Promise<HostDashboard> {
  const response = await api.get<HostDashboard>(
    `/api/host/${hostId}/dashboard`,
  );

  return response.data;
}

export async function createListing(
  listing: ListingCreatePayload,
): Promise<Listing> {
  const response = await api.post<Listing>(
    "/api/listings",
    listing,
  );

  return response.data;
}

export async function deleteListing(
  listingId: number,
  hostId: number,
): Promise<void> {
  await api.delete(`/api/listings/${listingId}`, {
    params: {
      host_id: hostId,
    },
  });
}

export async function updateListing(
  listingId: number,
  hostId: number,
  listing: ListingUpdatePayload,
): Promise<Listing> {
  const response = await api.put<Listing>(
    `/api/listings/${listingId}`,
    listing,
    {
      params: {
        host_id: hostId,
      },
    },
  );

  return response.data;
}

export async function getListingReviews(
  listingId: number,
): Promise<Review[]> {
  const response = await api.get<Review[]>(
    `/api/listings/${listingId}/reviews`,
  );

  return response.data;
}

export async function createReview(
  review: ReviewCreatePayload,
): Promise<Review> {
  const response = await api.post<Review>(
    "/api/reviews",
    review,
  );

  return response.data;
}
export default api;