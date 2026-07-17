"use client";

import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  createBooking,
  getListingAvailability,
} from "@/services/api";

import type {
  Booking,
  UnavailableRange,
} from "@/types";

interface BookingCardProps {
  listingId: number;
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  guestId?: number;
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getLocalDate() {
  const currentDate = new Date();
  const offset = currentDate.getTimezoneOffset();

  return new Date(
    currentDate.getTime() - offset * 60 * 1000,
  )
    .toISOString()
    .split("T")[0];
}

function addOneDay(dateValue: string) {
  const date = new Date(`${dateValue}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);

  return date.toISOString().split("T")[0];
}

function formatDate(dateValue: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateValue}T00:00:00`));
}

export default function BookingCard({
  listingId,
  pricePerNight,
  cleaningFee,
  maxGuests,
  guestId = 3,
}: BookingCardProps) {
  const today = getLocalDate();

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestCount, setGuestCount] = useState(1);

  const [unavailableRanges, setUnavailableRanges] =
    useState<UnavailableRange[]>([]);

  const [loadingAvailability, setLoadingAvailability] =
    useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    async function loadAvailability() {
      try {
        const result =
          await getListingAvailability(listingId);

        setUnavailableRanges(result.unavailable_ranges);
      } catch {
        setErrorMessage(
          "Unable to load the unavailable dates.",
        );
      } finally {
        setLoadingAvailability(false);
      }
    }

    loadAvailability();
  }, [listingId]);

  const numberOfNights = useMemo(() => {
    if (!checkIn || !checkOut) {
      return 0;
    }

    const start = new Date(
      `${checkIn}T00:00:00Z`,
    ).getTime();

    const end = new Date(
      `${checkOut}T00:00:00Z`,
    ).getTime();

    const nights = Math.round(
      (end - start) / (1000 * 60 * 60 * 24),
    );

    return nights > 0 ? nights : 0;
  }, [checkIn, checkOut]);

  const nightlyAmount = pricePerNight * numberOfNights;
  const serviceFee = nightlyAmount * 0.12;

  const totalAmount =
    nightlyAmount + cleaningFee + serviceFee;

  function selectedDatesOverlap() {
    if (!checkIn || !checkOut) {
      return false;
    }

    return unavailableRanges.some((range) => {
      return (
        checkIn < range.check_out &&
        checkOut > range.check_in
      );
    });
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErrorMessage("");
    setBooking(null);

    if (!checkIn || !checkOut) {
      setErrorMessage(
        "Please select check-in and check-out dates.",
      );
      return;
    }

    if (checkOut <= checkIn) {
      setErrorMessage(
        "Check-out must be after check-in.",
      );
      return;
    }

    if (guestCount < 1 || guestCount > maxGuests) {
      setErrorMessage(
        `This property allows a maximum of ${maxGuests} guests.`,
      );
      return;
    }

    if (selectedDatesOverlap()) {
      setErrorMessage(
        "The selected dates are not available.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const result = await createBooking({
        listing_id: listingId,
        guest_id: guestId,
        check_in: checkIn,
        check_out: checkOut,
        guest_count: guestCount,
      });

      setBooking(result);

      const availability =
        await getListingAvailability(listingId);

      setUnavailableRanges(
        availability.unavailable_ranges,
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErrorMessage(
          error.response?.data?.detail ||
            "The booking could not be completed.",
        );
      } else {
        setErrorMessage(
          "The booking could not be completed.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="sticky top-28 rounded-2xl border p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <p>
          <span className="text-xl font-semibold">
            {formatPrice(pricePerNight)}
          </span>{" "}
          night
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border">
          <label className="border-r p-3">
            <span className="block text-xs font-bold uppercase">
              Check-in
            </span>

            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={(event) => {
                setCheckIn(event.target.value);
                setBooking(null);

                if (
                  checkOut &&
                  event.target.value >= checkOut
                ) {
                  setCheckOut("");
                }
              }}
              className="mt-1 w-full bg-transparent text-sm outline-none"
            />
          </label>

          <label className="p-3">
            <span className="block text-xs font-bold uppercase">
              Check-out
            </span>

            <input
              type="date"
              value={checkOut}
              min={checkIn ? addOneDay(checkIn) : today}
              onChange={(event) => {
                setCheckOut(event.target.value);
                setBooking(null);
              }}
              className="mt-1 w-full bg-transparent text-sm outline-none"
            />
          </label>

          <label className="col-span-2 border-t p-3">
            <span className="block text-xs font-bold uppercase">
              Guests
            </span>

            <select
              value={guestCount}
              onChange={(event) =>
                setGuestCount(Number(event.target.value))
              }
              className="mt-1 w-full bg-transparent text-sm outline-none"
            >
              {Array.from(
                { length: maxGuests },
                (_, index) => index + 1,
              ).map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </label>
        </div>

        {numberOfNights > 0 && (
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <span>
                {formatPrice(pricePerNight)} ×{" "}
                {numberOfNights} nights
              </span>

              <span>{formatPrice(nightlyAmount)}</span>
            </div>

            <div className="flex justify-between">
              <span>Cleaning fee</span>
              <span>{formatPrice(cleaningFee)}</span>
            </div>

            <div className="flex justify-between">
              <span>Service fee</span>
              <span>{formatPrice(serviceFee)}</span>
            </div>

            <div className="flex justify-between border-t pt-4 font-semibold">
              <span>Total</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {booking && (
          <div className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-green-800">
            <p className="font-semibold">
              Booking confirmed!
            </p>

            <p className="mt-1">
              Confirmation: {booking.confirmation_code}
            </p>

            <p className="mt-1">
              Total paid:{" "}
              {formatPrice(booking.total_amount)}
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={
            submitting ||
            loadingAvailability ||
            numberOfNights === 0
          }
          className="mt-5 w-full rounded-xl bg-[#ff385c] px-5 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {submitting ? "Confirming..." : "Reserve"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-neutral-500">
        Mock payment — no real money will be charged
      </p>

      {unavailableRanges.length > 0 && (
        <div className="mt-6 border-t pt-5">
          <p className="text-sm font-semibold">
            Unavailable dates
          </p>

          <div className="mt-2 space-y-1 text-xs text-neutral-600">
            {unavailableRanges.map((range) => (
              <p
                key={`${range.check_in}-${range.check_out}`}
              >
                {formatDate(range.check_in)} –{" "}
                {formatDate(range.check_out)}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}