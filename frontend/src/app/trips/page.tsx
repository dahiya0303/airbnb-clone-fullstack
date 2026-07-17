import Link from "next/link";

import { getUserBookings } from "@/services/api";
import type { Booking } from "@/types";

export const dynamic = "force-dynamic";

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default async function TripsPage() {
  let bookings: Booking[] = [];
  let errorMessage = "";

  try {
    bookings = await getUserBookings(3);
  } catch {
    errorMessage =
      "Unable to load your trips. Make sure the backend is running.";
  }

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

          <Link
            href="/"
            className="rounded-full border px-5 py-2 text-sm font-semibold hover:bg-neutral-50"
          >
            Explore stays
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-semibold">
          My Trips
        </h1>

        <p className="mt-2 text-neutral-600">
          View your upcoming and previous reservations.
        </p>

        {errorMessage && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        {!errorMessage && bookings.length === 0 && (
          <div className="mt-8 rounded-2xl border p-8">
            <h2 className="text-xl font-semibold">
              No trips booked yet
            </h2>

            <p className="mt-2 text-neutral-600">
              Start exploring properties and reserve your first stay.
            </p>

            <Link
              href="/"
              className="mt-5 inline-block rounded-xl bg-[#ff385c] px-5 py-3 font-semibold text-white"
            >
              Explore stays
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-6">
          {bookings.map((booking) => {
            const listing = booking.listing;

            const image =
              listing?.images?.[0]?.image_url ||
              "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d";

            return (
              <article
                key={booking.id}
                className="grid overflow-hidden rounded-2xl border bg-white shadow-sm md:grid-cols-[320px_1fr]"
              >
                <Link
                  href={`/listings/${booking.listing_id}`}
                  className="block h-64 md:h-full"
                >
                  <img
                    src={image}
                    alt={listing?.title || "Booked property"}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase text-[#ff385c]">
                        {booking.status}
                      </p>

                      <h2 className="mt-2 text-2xl font-semibold">
                        {listing?.title || "Airbnb property"}
                      </h2>

                      <p className="mt-2 text-neutral-600">
                        {listing?.location}, {listing?.city}
                      </p>
                    </div>

                    <div className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
                      Confirmed
                    </div>
                  </div>

                  <div className="mt-6 grid gap-5 border-y py-5 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Check-in
                      </p>

                      <p className="mt-1 font-semibold">
                        {formatDate(booking.check_in)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Check-out
                      </p>

                      <p className="mt-1 font-semibold">
                        {formatDate(booking.check_out)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Guests
                      </p>

                      <p className="mt-1 font-semibold">
                        {booking.guest_count}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-sm text-neutral-500">
                        Confirmation code
                      </p>

                      <p className="font-semibold">
                        {booking.confirmation_code}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-neutral-500">
                        Total paid
                      </p>

                      <p className="text-xl font-semibold">
                        {formatPrice(booking.total_amount)}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}