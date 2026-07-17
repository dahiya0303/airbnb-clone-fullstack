import Link from "next/link";
import { notFound } from "next/navigation";

import { getListing } from "@/services/api";
import type { Listing } from "@/types";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default async function ListingDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;
  const listingId = Number(id);

  if (!Number.isInteger(listingId)) {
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
    listing.images.length > 0
      ? listing.images.map((image) => image.image_url)
      : [fallbackImage];

  const mainImage = images[0] || fallbackImage;
  const secondImage = images[1] || mainImage;

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold text-[#ff385c]"
          >
            airbnb
          </Link>

          <Link
            href="/"
            className="rounded-full border px-5 py-2 text-sm font-semibold"
          >
            Back to stays
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <section>
          <h1 className="text-3xl font-semibold">
            {listing.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">
              ★ {listing.rating.toFixed(2)}
            </span>

            <span>·</span>

            <span className="underline">
              {listing.review_count} reviews
            </span>

            <span>·</span>

            <span className="font-semibold underline">
              {listing.location}, {listing.city}, {listing.country}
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
              alt={`${listing.title} view`}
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
                {listing.max_guests} guests · {listing.bedrooms} bedrooms ·{" "}
                {listing.beds} beds · {listing.bathrooms} bathrooms
              </p>

              {listing.host?.is_superhost && (
                <p className="mt-3 font-semibold">
                  Superhost
                </p>
              )}
            </section>

            <section className="border-b py-8">
              <h2 className="text-2xl font-semibold">
                About this place
              </h2>

              <p className="mt-4 leading-7 text-neutral-700">
                {listing.description}
              </p>
            </section>

            <section className="border-b py-8">
              <h2 className="text-2xl font-semibold">
                What this place offers
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {listing.amenities?.map((amenity) => (
                  <div
                    key={amenity.id}
                    className="rounded-xl border p-4"
                  >
                    {amenity.name}
                  </div>
                ))}
              </div>
            </section>

            <section className="py-8">
              <h2 className="text-2xl font-semibold">
                Hosted by {listing.host?.name || "Host"}
              </h2>

              {listing.host?.bio && (
                <p className="mt-4 text-neutral-700">
                  {listing.host.bio}
                </p>
              )}
            </section>
          </div>

          <aside>
            <div className="sticky top-8 rounded-2xl border p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <p>
                  <span className="text-xl font-semibold">
                    {formatPrice(listing.price_per_night)}
                  </span>{" "}
                  night
                </p>

                <span className="text-sm">
                  ★ {listing.rating.toFixed(2)}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border">
                <div className="border-r p-3">
                  <p className="text-xs font-bold uppercase">
                    Check-in
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    Add date
                  </p>
                </div>

                <div className="p-3">
                  <p className="text-xs font-bold uppercase">
                    Check-out
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    Add date
                  </p>
                </div>

                <div className="col-span-2 border-t p-3">
                  <p className="text-xs font-bold uppercase">
                    Guests
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    1 guest
                  </p>
                </div>
              </div>

              <button className="mt-5 w-full rounded-xl bg-[#ff385c] px-5 py-4 font-semibold text-white">
                Reserve
              </button>

              <p className="mt-4 text-center text-sm text-neutral-500">
                You will not be charged yet
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}