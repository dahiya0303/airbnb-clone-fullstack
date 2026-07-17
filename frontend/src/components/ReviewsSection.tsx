"use client";

import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  createReview,
  getListingReviews,
} from "@/services/api";

import type { Review } from "@/types";

interface ReviewsSectionProps {
  listingId: number;
  rating: number;
  reviewCount: number;
  userId?: number;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default function ReviewsSection({
  listingId,
  rating,
  reviewCount,
  userId = 3,
}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedRating, setSelectedRating] = useState(5);
  const [comment, setComment] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadReviews() {
      try {
        const result = await getListingReviews(listingId);

        if (active) {
          setReviews(result);
        }
      } catch {
        if (active) {
          setErrorMessage("Reviews could not be loaded.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReviews();

    return () => {
      active = false;
    };
  }, [listingId]);

  const displayedRating = useMemo(() => {
    if (reviews.length === 0) {
      return rating;
    }

    const total = reviews.reduce(
      (sum, review) => sum + review.rating,
      0,
    );

    return total / reviews.length;
  }, [reviews, rating]);

  const displayedReviewCount =
    reviews.length > 0 ? reviews.length : reviewCount;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const cleanComment = comment.trim();

    if (cleanComment.length < 10) {
      setErrorMessage(
        "Please write a review of at least 10 characters.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const newReview = await createReview({
        listing_id: listingId,
        user_id: userId,
        rating: selectedRating,
        comment: cleanComment,
      });

      setReviews((currentReviews) => [
        newReview,
        ...currentReviews,
      ]);

      setComment("");
      setSelectedRating(5);
      setSuccessMessage("Your review was submitted.");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail;

        setErrorMessage(
          typeof detail === "string"
            ? detail
            : "The review could not be submitted.",
        );
      } else {
        setErrorMessage(
          "The review could not be submitted.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="border-t py-8">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-semibold">
          ★ {displayedRating.toFixed(2)}
        </h2>

        <span>·</span>

        <span className="text-lg font-semibold">
          {displayedReviewCount}{" "}
          {displayedReviewCount === 1
            ? "review"
            : "reviews"}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-7 rounded-2xl border bg-neutral-50 p-5"
      >
        <h3 className="text-lg font-semibold">
          Write a review
        </h3>

        <p className="mt-1 text-sm text-neutral-600">
          Share your experience with other guests.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-[180px_1fr]">
          <label>
            <span className="text-sm font-semibold">
              Rating
            </span>

            <select
              value={selectedRating}
              onChange={(event) =>
                setSelectedRating(
                  Number(event.target.value),
                )
              }
              className="mt-2 w-full rounded-xl border bg-white px-4 py-3"
            >
              <option value={5}>5 — Excellent</option>
              <option value={4}>4 — Very good</option>
              <option value={3}>3 — Good</option>
              <option value={2}>2 — Fair</option>
              <option value={1}>1 — Poor</option>
            </select>
          </label>

          <label>
            <span className="text-sm font-semibold">
              Comment
            </span>

            <textarea
              required
              minLength={10}
              rows={4}
              value={comment}
              onChange={(event) =>
                setComment(event.target.value)
              }
              placeholder="Describe your stay..."
              className="mt-2 w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-neutral-900"
            />
          </label>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#ff385c] px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {submitting
              ? "Submitting..."
              : "Submit review"}
          </button>
        </div>
      </form>

      {loading && (
        <p className="mt-6 text-neutral-600">
          Loading reviews...
        </p>
      )}

      {!loading &&
        !errorMessage &&
        reviews.length === 0 && (
          <div className="mt-6 rounded-xl border p-5">
            <p className="font-semibold">
              No reviews yet
            </p>

            <p className="mt-1 text-neutral-600">
              Be the first guest to review this property.
            </p>
          </div>
        )}

      <div className="mt-7 grid gap-6 md:grid-cols-2">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="rounded-2xl border p-5"
          >
            <div className="flex items-center gap-4">
              {review.user?.avatar_url ? (
                <img
                  src={review.user.avatar_url}
                  alt={review.user.name}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-200 font-semibold">
                  {review.user?.name
                    ?.charAt(0)
                    .toUpperCase() || "G"}
                </div>
              )}

              <div>
                <h3 className="font-semibold">
                  {review.user?.name || "Guest"}
                </h3>

                <p className="text-sm text-neutral-500">
                  {formatDate(review.created_at)}
                </p>
              </div>
            </div>

            <p className="mt-4 font-semibold">
              {"★".repeat(review.rating)}
              {"☆".repeat(5 - review.rating)}
            </p>

            <p className="mt-3 leading-7 text-neutral-700">
              {review.comment}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}