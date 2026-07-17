"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  getUserWishlist,
  removeFromWishlist,
} from "@/services/api";

import type { WishlistItem } from "@/types";

const CURRENT_USER_ID = 3;

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadWishlist() {
      try {
        const result =
          await getUserWishlist(CURRENT_USER_ID);

        setItems(result);
      } catch {
        setErrorMessage("Unable to load your wishlist.");
      } finally {
        setLoading(false);
      }
    }

    loadWishlist();
  }, []);

  async function removeItem(listingId: number) {
    try {
      await removeFromWishlist(
        CURRENT_USER_ID,
        listingId,
      );

      setItems((currentItems) =>
        currentItems.filter(
          (item) => item.listing_id !== listingId,
        ),
      );
    } catch {
      setErrorMessage(
        "The property could not be removed.",
      );
    }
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
            className="rounded-full border px-5 py-2 text-sm font-semibold"
          >
            Explore stays
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-semibold">
          Wishlist
        </h1>

        <p className="mt-2 text-neutral-600">
          Properties you have saved for later.
        </p>

        {loading && (
          <p className="mt-8 text-neutral-600">
            Loading wishlist...
          </p>
        )}

        {errorMessage && (
          <div className="mt-8 rounded-xl bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        {!loading &&
          !errorMessage &&
          items.length === 0 && (
            <div className="mt-8 rounded-2xl border p-8">
              <h2 className="text-xl font-semibold">
                Your wishlist is empty
              </h2>

              <p className="mt-2 text-neutral-600">
                Save properties that you would like to
                visit.
              </p>

              <Link
                href="/"
                className="mt-5 inline-block rounded-xl bg-[#ff385c] px-5 py-3 font-semibold text-white"
              >
                Explore stays
              </Link>
            </div>
          )}

        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const listing = item.listing;

            if (!listing) {
              return null;
            }

            const image =
              listing.images?.[0]?.image_url ||
              "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d";

            return (
              <article key={item.id}>
                <Link
                  href={`/listings/${listing.id}`}
                  className="block"
                >
                  <div className="aspect-square overflow-hidden rounded-2xl bg-neutral-200">
                    <img
                      src={image}
                      alt={listing.title}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  </div>

                  <div className="mt-3 flex justify-between gap-4">
                    <div>
                      <h2 className="font-semibold">
                        {listing.city},{" "}
                        {listing.country}
                      </h2>

                      <p className="mt-1 text-sm text-neutral-600">
                        {listing.title}
                      </p>

                      <p className="mt-2">
                        <span className="font-semibold">
                          {formatPrice(
                            listing.price_per_night,
                          )}
                        </span>{" "}
                        night
                      </p>
                    </div>

                    <span className="text-sm">
                      ★ {listing.rating.toFixed(2)}
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    removeItem(listing.id)
                  }
                  className="mt-4 rounded-full border px-4 py-2 text-sm font-semibold hover:bg-neutral-50"
                >
                  Remove
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}