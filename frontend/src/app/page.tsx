"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  getListingAvailability,
  getListings,
} from "@/services/api";

import type { Listing } from "@/types";

const PAGE_SIZE = 4;

const emptyFilters = {
  location: "",
  checkIn: "",
  checkOut: "",
  guests: "",
  minPrice: "",
  maxPrice: "",
  propertyType: "",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset();

  return new Date(
    date.getTime() - offset * 60 * 1000,
  )
    .toISOString()
    .split("T")[0];
}

export default function Home() {
  const today = getToday();

  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] =
    useState<Listing[]>([]);

  const [filters, setFilters] = useState(emptyFilters);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadListings() {
      try {
        const result = await getListings();

        setListings(result);
        setFilteredListings(result);
      } catch {
        setErrorMessage(
          "Unable to load properties. Make sure the FastAPI backend is running.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadListings();
  }, []);

  const propertyTypes = useMemo(() => {
    return Array.from(
      new Set(
        listings
          .map((listing) => listing.property_type)
          .filter(Boolean),
      ),
    ).sort();
  }, [listings]);

  const totalPages = Math.ceil(
    filteredListings.length / PAGE_SIZE,
  );

  const visibleListings = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;

    return filteredListings.slice(
      start,
      start + PAGE_SIZE,
    );
  }, [filteredListings, page]);

  function updateFilter(
    field: keyof typeof emptyFilters,
    value: string,
  ) {
    setFilters((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErrorMessage("");

    if (
      (filters.checkIn && !filters.checkOut) ||
      (!filters.checkIn && filters.checkOut)
    ) {
      setErrorMessage(
        "Please select both check-in and check-out dates.",
      );
      return;
    }

    if (
      filters.checkIn &&
      filters.checkOut &&
      filters.checkOut <= filters.checkIn
    ) {
      setErrorMessage(
        "Check-out must be after check-in.",
      );
      return;
    }

    if (
      filters.minPrice &&
      filters.maxPrice &&
      Number(filters.maxPrice) <
        Number(filters.minPrice)
    ) {
      setErrorMessage(
        "Maximum price cannot be lower than minimum price.",
      );
      return;
    }

    setSearching(true);

    try {
      const locationText =
        filters.location.trim().toLowerCase();

      let result = listings.filter((listing) => {
        const locationMatches =
          !locationText ||
          listing.city
            .toLowerCase()
            .includes(locationText) ||
          listing.location
            .toLowerCase()
            .includes(locationText) ||
          listing.country
            .toLowerCase()
            .includes(locationText) ||
          listing.title
            .toLowerCase()
            .includes(locationText);

        const guestsMatch =
          !filters.guests ||
          listing.max_guests >=
            Number(filters.guests);

        const minPriceMatches =
          !filters.minPrice ||
          listing.price_per_night >=
            Number(filters.minPrice);

        const maxPriceMatches =
          !filters.maxPrice ||
          listing.price_per_night <=
            Number(filters.maxPrice);

        const propertyTypeMatches =
          !filters.propertyType ||
          listing.property_type.toLowerCase() ===
            filters.propertyType.toLowerCase();

        return (
          locationMatches &&
          guestsMatch &&
          minPriceMatches &&
          maxPriceMatches &&
          propertyTypeMatches
        );
      });

      if (filters.checkIn && filters.checkOut) {
        const availabilityChecks = await Promise.all(
          result.map(async (listing) => {
            const availability =
              await getListingAvailability(listing.id);

            const datesOverlap =
              availability.unavailable_ranges.some(
                (range) =>
                  filters.checkIn < range.check_out &&
                  filters.checkOut > range.check_in,
              );

            return datesOverlap ? null : listing;
          }),
        );

        result = availabilityChecks.filter(
          (listing): listing is Listing =>
            listing !== null,
        );
      }

      setFilteredListings(result);
      setPage(1);
    } catch {
      setErrorMessage(
        "Unable to check property availability.",
      );
    } finally {
      setSearching(false);
    }
  }

  function resetSearch() {
    setFilters(emptyFilters);
    setFilteredListings(listings);
    setErrorMessage("");
    setPage(1);
  }

  function changePage(newPage: number) {
    setPage(newPage);

    document
      .getElementById("results")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="sticky top-0 z-30 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold text-[#ff385c]"
          >
            airbnb
          </Link>

          <a
            href="#search"
            className="hidden rounded-full border px-6 py-3 text-sm font-semibold shadow-sm hover:shadow-md md:block"
          >
            Anywhere&nbsp;&nbsp; | &nbsp;&nbsp;Any
            week&nbsp;&nbsp; | &nbsp;&nbsp;Add guests
          </a>

          <nav className="flex items-center gap-2">
            <Link
              href="/trips"
              className="hidden rounded-full px-4 py-2 text-sm font-semibold hover:bg-neutral-100 sm:block"
            >
              My Trips
            </Link>

            <Link
              href="/wishlist"
              className="hidden rounded-full px-4 py-2 text-sm font-semibold hover:bg-neutral-100 sm:block"
            >
              Wishlist
            </Link>

            <Link
              href="/host"
              className="rounded-full border px-5 py-3 text-sm font-semibold hover:bg-neutral-50"
            >
              Host menu
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold">
            Explore stays
          </h1>

          <p className="mt-2 text-neutral-600">
            Find comfortable places for your next trip.
          </p>
        </div>

        <form
          id="search"
          onSubmit={handleSearch}
          className="mb-10 rounded-2xl border bg-white p-5 shadow-sm"
        >
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <label>
              <span className="text-xs font-bold uppercase text-neutral-600">
                Destination
              </span>

              <input
                type="text"
                value={filters.location}
                onChange={(event) =>
                  updateFilter(
                    "location",
                    event.target.value,
                  )
                }
                placeholder="Goa, Delhi, Manali..."
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
              />
            </label>

            <label>
              <span className="text-xs font-bold uppercase text-neutral-600">
                Check-in
              </span>

              <input
                type="date"
                value={filters.checkIn}
                min={today}
                onChange={(event) => {
                  updateFilter(
                    "checkIn",
                    event.target.value,
                  );

                  if (
                    filters.checkOut &&
                    event.target.value >=
                      filters.checkOut
                  ) {
                    updateFilter("checkOut", "");
                  }
                }}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
              />
            </label>

            <label>
              <span className="text-xs font-bold uppercase text-neutral-600">
                Check-out
              </span>

              <input
                type="date"
                value={filters.checkOut}
                min={filters.checkIn || today}
                onChange={(event) =>
                  updateFilter(
                    "checkOut",
                    event.target.value,
                  )
                }
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
              />
            </label>

            <label>
              <span className="text-xs font-bold uppercase text-neutral-600">
                Guests
              </span>

              <input
                type="number"
                min="1"
                max="20"
                value={filters.guests}
                onChange={(event) =>
                  updateFilter(
                    "guests",
                    event.target.value,
                  )
                }
                placeholder="Number of guests"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <label>
              <span className="text-xs font-bold uppercase text-neutral-600">
                Minimum price
              </span>

              <input
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(event) =>
                  updateFilter(
                    "minPrice",
                    event.target.value,
                  )
                }
                placeholder="₹0"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
              />
            </label>

            <label>
              <span className="text-xs font-bold uppercase text-neutral-600">
                Maximum price
              </span>

              <input
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(event) =>
                  updateFilter(
                    "maxPrice",
                    event.target.value,
                  )
                }
                placeholder="Any price"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
              />
            </label>

            <label>
              <span className="text-xs font-bold uppercase text-neutral-600">
                Property type
              </span>

              <select
                value={filters.propertyType}
                onChange={(event) =>
                  updateFilter(
                    "propertyType",
                    event.target.value,
                  )
                }
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
              >
                <option value="">
                  All property types
                </option>

                {propertyTypes.map((propertyType) => (
                  <option
                    key={propertyType}
                    value={propertyType}
                  >
                    {propertyType}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={resetSearch}
              className="rounded-xl border px-6 py-3 font-semibold hover:bg-neutral-50"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={searching || loading}
              className="rounded-xl bg-[#ff385c] px-7 py-3 font-semibold text-white hover:bg-[#e61e4d] disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              {searching
                ? "Searching..."
                : "Search stays"}
            </button>
          </div>
        </form>

        {errorMessage && (
          <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        <div
          id="results"
          className="scroll-mt-32"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">
              Available properties
            </h2>

            {!loading && (
              <p className="text-sm text-neutral-600">
                {filteredListings.length}{" "}
                {filteredListings.length === 1
                  ? "property"
                  : "properties"}{" "}
                found
              </p>
            )}
          </div>

          {loading && (
            <div className="rounded-xl border p-6 text-neutral-600">
              Loading properties...
            </div>
          )}

          {!loading &&
            !errorMessage &&
            filteredListings.length === 0 && (
              <div className="rounded-xl border p-8 text-center">
                <h3 className="text-xl font-semibold">
                  No properties found
                </h3>

                <p className="mt-2 text-neutral-600">
                  Try changing the destination, dates,
                  price or number of guests.
                </p>

                <button
                  type="button"
                  onClick={resetSearch}
                  className="mt-5 rounded-xl bg-[#ff385c] px-5 py-3 font-semibold text-white"
                >
                  Clear filters
                </button>
              </div>
            )}

          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleListings.map((listing) => {
              const image =
                listing.images?.[0]?.image_url ||
                "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d";

              const rating = Number(
                listing.rating || 0,
              );

              return (
                <Link
                  key={listing.id}
                  href={`/listings/${listing.id}`}
                  className="group block"
                >
                  <div className="aspect-square overflow-hidden rounded-2xl bg-neutral-200">
                    <img
                      src={image}
                      alt={listing.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="mt-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold">
                        {listing.city},{" "}
                        {listing.country}
                      </h3>

                      <span className="whitespace-nowrap text-sm">
                        ★ {rating.toFixed(2)}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-sm text-neutral-600">
                      {listing.title}
                    </p>

                    <p className="mt-2">
                      <span className="font-semibold">
                        {formatPrice(
                          listing.price_per_night,
                        )}
                      </span>{" "}
                      <span className="text-sm">
                        night
                      </span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page === 1}
                onClick={() =>
                  changePage(page - 1)
                }
                className="rounded-xl border px-5 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm font-semibold">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page === totalPages}
                onClick={() =>
                  changePage(page + 1)
                }
                className="rounded-xl border px-5 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}