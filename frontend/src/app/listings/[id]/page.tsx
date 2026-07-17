import Link from "next/link";
import { notFound } from "next/navigation";

import BookingCard from "@/components/BookingCard";
import ReviewsSection from "@/components/ReviewsSection";
import WishlistButton from "@/components/WishlistButton";
import { getListing } from "@/services/api";
import type { Listing } from "@/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ListingDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;
  const listingId = Number(id);

  if (!Number.isInteger(listingId) || listingId < 1) {
    notFound();
  }

  let listing: Listing;

  try {
    listing = await getListing(listingId);
  } catch {
    notFound();
  }

  const fallbackImage =
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d";

  const images =
    listing.images?.length > 0
      ? listing.images.map((image) => image.image_url)
      : [fallbackImage];

  const mainImage = images[0] || fallbackImage;
  const secondImage = images[1] || mainImage;

  const rating = Number(listing.rating || 0);
  const reviewCount = Number(listing.review_count || 0);

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="sticky top-0 z-20 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold text-[#ff385c]"
          >
            airbnb
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/trips"
              className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-neutral-100"
            >
              My Trips
            </Link>

            <Link
              href="/wishlist"
              className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-neutral-100"
            >
              Wishlist
            </Link>

            <Link
              href="/"
              className="rounded-full border px-5 py-2 text-sm font-semibold hover:bg-neutral-50"
            >
              Back to stays
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <section>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-3xl font-semibold">
              {listing.title}
            </h1>

            <WishlistButton
              listingId={listing.id}
              userId={3}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">
              ★ {rating.toFixed(2)}
            </span>

            <span>·</span>

            <span className="underline">
              {reviewCount}{" "}
              {reviewCount === 1 ? "review" : "reviews"}
            </span>

            <span>·</span>

            <span className="font-semibold underline">
              {listing.location}, {listing.city},{" "}
              {listing.country}
            </span>
          </div>
        </section>

        <section className="mt-6 grid h-[480px] grid-cols-1 gap-2 overflow-hidden rounded-2xl md:grid-cols-2">
          <img
            src={mainImage}
            alt={listing.title}
            className="h-full w-full object-cover"
          />

          <div className="hidden grid-rows-2 gap-2 md:grid">
            <img
              src={secondImage}
              alt={`${listing.title} second view`}
              className="h-full w-full object-cover"
            />

            <img
              src={mainImage}
              alt={`${listing.title} additional view`}
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
          <div>
            <section className="border-b pb-8">
              <h2 className="text-2xl font-semibold">
                {listing.property_type} hosted by{" "}
                {listing.host?.name || "Airbnb Host"}
              </h2>

              <p className="mt-2 text-neutral-600">
                {listing.max_guests} guests ·{" "}
                {listing.bedrooms} bedrooms ·{" "}
                {listing.beds} beds ·{" "}
                {listing.bathrooms} bathrooms
              </p>

              {listing.host?.is_superhost && (
                <p className="mt-3 font-semibold">
                  ★ Superhost
                </p>
              )}
            </section>

            <section className="border-b py-8">
              <h2 className="text-2xl font-semibold">
                About this place
              </h2>

              <p className="mt-4 leading-7 text-neutral-700">
                {listing.description ||
                  "A comfortable place for your stay."}
              </p>
            </section>

            <section className="border-b py-8">
              <h2 className="text-2xl font-semibold">
                What this place offers
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {listing.amenities?.length ? (
                  listing.amenities.map((amenity) => (
                    <div
                      key={amenity.id}
                      className="rounded-xl border p-4"
                    >
                      {amenity.name}
                    </div>
                  ))
                ) : (
                  <p className="text-neutral-600">
                    Amenities information is not available.
                  </p>
                )}
              </div>
            </section>

            <ReviewsSection
              listingId={listing.id}
              rating={rating}
              reviewCount={reviewCount}
            />

            <section className="py-8">
              <h2 className="text-2xl font-semibold">
                Hosted by {listing.host?.name || "Host"}
              </h2>

              {listing.host?.bio && (
                <p className="mt-4 leading-7 text-neutral-700">
                  {listing.host.bio}
                </p>
              )}

              {listing.host?.is_superhost && (
                <p className="mt-3 font-semibold">
                  This host is a Superhost.
                </p>
              )}
            </section>
          </div>

          <aside>
            <BookingCard
              listingId={listing.id}
              pricePerNight={listing.price_per_night}
              cleaningFee={listing.cleaning_fee || 0}
              maxGuests={listing.max_guests}
              guestId={3}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}