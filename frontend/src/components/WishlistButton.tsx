"use client";

import { useEffect, useState } from "react";

import {
  addToWishlist,
  getUserWishlist,
  removeFromWishlist,
} from "@/services/api";

interface WishlistButtonProps {
  listingId: number;
  userId?: number;
}

export default function WishlistButton({
  listingId,
  userId = 3,
}: WishlistButtonProps) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function checkWishlist() {
      try {
        const items = await getUserWishlist(userId);

        if (active) {
          setSaved(
            items.some(
              (item) => item.listing_id === listingId,
            ),
          );
        }
      } catch {
        if (active) {
          setMessage("Unable to check wishlist.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkWishlist();

    return () => {
      active = false;
    };
  }, [listingId, userId]);

  async function toggleWishlist() {
    setLoading(true);
    setMessage("");

    try {
      if (saved) {
        await removeFromWishlist(userId, listingId);
        setSaved(false);
        setMessage("Removed from wishlist.");
      } else {
        await addToWishlist(userId, listingId);
        setSaved(true);
        setMessage("Saved to wishlist.");
      }
    } catch {
      setMessage("Wishlist could not be updated.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggleWishlist}
        disabled={loading}
        className="rounded-full border px-5 py-2 text-sm font-semibold hover:bg-neutral-50 disabled:opacity-50"
      >
        {saved ? "♥ Saved" : "♡ Save"}
      </button>

      {message && (
        <p className="mt-2 text-right text-xs text-neutral-600">
          {message}
        </p>
      )}
    </div>
  );
}