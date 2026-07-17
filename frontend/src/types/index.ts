export interface ListingImage {
  id: number;
  image_url: string;
  display_order: number;
}

export interface Amenity {
  id: number;
  name: string;
  icon?: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar_url?: string | null;
  bio?: string | null;
  is_superhost: boolean;
}

export interface Listing {
  id: number;
  host_id: number;
  title: string;
  description?: string;
  location: string;
  city: string;
  country: string;
  property_type: string;
  price_per_night: number;
  cleaning_fee?: number;
  max_guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  rating: number;
  review_count: number;
  is_active: boolean;
  images: ListingImage[];
  amenities?: Amenity[];
  host?: User;
  created_at?: string;
  updated_at?: string;
}

export interface ListingFilters {
  location?: string;
  min_price?: number;
  max_price?: number;
  property_type?: string;
  guests?: number;
  amenity?: string;
  page?: number;
  limit?: number;
}

export interface UnavailableRange {
  check_in: string;
  check_out: string;
}

export interface AvailabilityResponse {
  listing_id: number;
  unavailable_ranges: UnavailableRange[];
}

export interface BookingPayload {
  listing_id: number;
  guest_id: number;
  check_in: string;
  check_out: string;
  guest_count: number;
}

export interface Booking {
  id: number;
  listing_id: number;
  guest_id: number;
  check_in: string;
  check_out: string;
  guest_count: number;
  nightly_amount: number;
  cleaning_fee: number;
  service_fee: number;
  total_amount: number;
  status: string;
  confirmation_code: string;
  created_at: string;
  listing?: Listing;
}

export interface WishlistItem {
  id: number;
  user_id: number;
  listing_id: number;
  created_at: string;
  listing?: Listing;
}

export interface HostStatistics {
  total_listings: number;
  active_listings: number;
  total_bookings: number;
  confirmed_bookings: number;
  total_revenue: number;
}

export interface HostDashboard {
  host: User;
  statistics: HostStatistics;
  listings: Listing[];
  recent_bookings: Array<
    Booking & {
      guest?: User;
    }
  >;
}

export interface ListingCreatePayload {
  host_id: number;
  title: string;
  description: string;
  location: string;
  city: string;
  country: string;
  property_type: string;
  price_per_night: number;
  cleaning_fee: number;
  max_guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  image_urls: string[];
  amenities: string[];
}

export type ListingUpdatePayload = Omit<
  ListingCreatePayload,
  "host_id"
>;

export interface Review {
  id: number;
  listing_id: number;
  user_id: number;
  rating: number;
  comment: string;
  created_at: string;
  user?: User;
}

export interface ReviewCreatePayload {
  listing_id: number;
  user_id: number;
  rating: number;
  comment: string;
}