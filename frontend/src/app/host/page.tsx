import Link from "next/link";
import HostPropertyActions from "@/components/HostPropertyActions";
import { getHostDashboard } from "@/services/api";
import type { HostDashboard } from "@/types";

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

export default async function HostPage() {
  let dashboard: HostDashboard | null = null;
  let errorMessage = "";

  try {
    dashboard = await getHostDashboard(1);
  } catch {
    errorMessage =
      "Unable to load the host dashboard. Make sure the backend is running.";
  }

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b bg-white">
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
              className="rounded-full border px-5 py-2 text-sm font-semibold"
            >
              Explore stays
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-semibold">
          Host Dashboard
        </h1>

        <p className="mt-2 text-neutral-600">
          Manage your properties and view recent reservations.
        </p>

        {errorMessage && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        {dashboard && (
          <>
            <section className="mt-8 rounded-2xl border bg-white p-6">
              <div className="flex flex-wrap items-center gap-5">
                {dashboard.host.avatar_url && (
                  <img
                    src={dashboard.host.avatar_url}
                    alt={dashboard.host.name}
                    className="h-20 w-20 rounded-full object-cover"
                  />
                )}

                <div>
                  <h2 className="text-2xl font-semibold">
                    {dashboard.host.name}
                  </h2>

                  <p className="mt-1 text-neutral-600">
                    {dashboard.host.email}
                  </p>

                  {dashboard.host.is_superhost && (
                    <p className="mt-2 font-semibold">
                      ★ Superhost
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-2xl border bg-white p-5">
                <p className="text-sm text-neutral-500">
                  Total listings
                </p>

                <p className="mt-2 text-3xl font-semibold">
                  {dashboard.statistics.total_listings}
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-5">
                <p className="text-sm text-neutral-500">
                  Active listings
                </p>

                <p className="mt-2 text-3xl font-semibold">
                  {dashboard.statistics.active_listings}
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-5">
                <p className="text-sm text-neutral-500">
                  Total bookings
                </p>

                <p className="mt-2 text-3xl font-semibold">
                  {dashboard.statistics.total_bookings}
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-5">
                <p className="text-sm text-neutral-500">
                  Confirmed
                </p>

                <p className="mt-2 text-3xl font-semibold">
                  {dashboard.statistics.confirmed_bookings}
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-5">
                <p className="text-sm text-neutral-500">
                  Revenue
                </p>

                <p className="mt-2 text-2xl font-semibold">
                  {formatPrice(
                    dashboard.statistics.total_revenue,
                  )}
                </p>
              </div>
            </section>

            <section className="mt-12">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">
                  Your properties
                </h2>

                <Link
                  href="/host/add-property"
                  className="rounded-xl bg-[#ff385c] px-5 py-3 font-semibold text-white hover:bg-[#e61e4d]"
                >
                  Add property
                </Link>
              </div>

              <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
                {dashboard.listings.map((listing) => {
                  const image =
                    listing.images?.[0]?.image_url ||
                    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d";

                  return (
                    <article
                      key={listing.id}
                      className="overflow-hidden rounded-2xl border bg-white"
                    >
                      <Link href={`/listings/${listing.id}`}>
                        <img
                          src={image}
                          alt={listing.title}
                          className="aspect-square w-full object-cover"
                        />
                      </Link>

                      <div className="p-4">
                        <h3 className="font-semibold">
                          {listing.title}
                        </h3>

                        <p className="mt-1 text-sm text-neutral-600">
                          {listing.city}, {listing.country}
                        </p>

                        <div className="mt-4 flex items-center justify-between">
                          <span className="font-semibold">
                            {formatPrice(
                              listing.price_per_night,
                            )}
                          </span>

                          <span className="text-sm">
                            ★ {listing.rating.toFixed(2)}
                          </span>
                        </div>

                        <div className="mt-4">
                            <HostPropertyActions
                              listingId={listing.id}
                              hostId={listing.host_id}
                              listingTitle={listing.title}
                             />
                        </div>

                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="mt-12">
              <h2 className="text-2xl font-semibold">
                Recent bookings
              </h2>

              <div className="mt-6 overflow-hidden rounded-2xl border bg-white">
                {dashboard.recent_bookings.length === 0 && (
                  <p className="p-6 text-neutral-600">
                    No bookings have been received yet.
                  </p>
                )}

                {dashboard.recent_bookings.map(
                  (booking, index) => (
                    <div
                      key={booking.id}
                      className={`grid gap-4 p-6 md:grid-cols-5 ${
                        index > 0 ? "border-t" : ""
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold uppercase text-neutral-500">
                          Property
                        </p>

                        <p className="mt-1 font-semibold">
                          {booking.listing?.title}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase text-neutral-500">
                          Guest
                        </p>

                        <p className="mt-1 font-semibold">
                          {booking.guest?.name ||
                            `Guest ${booking.guest_id}`}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase text-neutral-500">
                          Dates
                        </p>

                        <p className="mt-1">
                          {formatDate(booking.check_in)}
                        </p>

                        <p className="text-sm text-neutral-500">
                          to {formatDate(booking.check_out)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase text-neutral-500">
                          Status
                        </p>

                        <p className="mt-1 font-semibold capitalize text-green-700">
                          {booking.status}
                        </p>
                      </div>

                      <div className="md:text-right">
                        <p className="text-xs font-bold uppercase text-neutral-500">
                          Amount
                        </p>

                        <p className="mt-1 text-lg font-semibold">
                          {formatPrice(
                            booking.total_amount,
                          )}
                        </p>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </section>
          </>
        )}
      </section>
    </main>
  );
}