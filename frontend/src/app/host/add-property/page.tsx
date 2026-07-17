"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

import { createListing } from "@/services/api";

const initialForm = {
  title: "",
  description: "",
  location: "",
  city: "",
  country: "India",
  property_type: "Apartment",
  price_per_night: "",
  cleaning_fee: "0",
  max_guests: "1",
  bedrooms: "1",
  beds: "1",
  bathrooms: "1",
  image_urls: "",
  amenities: "",
};

export default function AddPropertyPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function updateField(
    field: keyof typeof initialForm,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSubmitting(true);
    setErrorMessage("");

    try {
      await createListing({
        host_id: 1,
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        city: form.city.trim(),
        country: form.country.trim(),
        property_type: form.property_type,
        price_per_night: Number(form.price_per_night),
        cleaning_fee: Number(form.cleaning_fee),
        max_guests: Number(form.max_guests),
        bedrooms: Number(form.bedrooms),
        beds: Number(form.beds),
        bathrooms: Number(form.bathrooms),

        image_urls: form.image_urls
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),

        amenities: form.amenities
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      });

      router.push("/host");
      router.refresh();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail;

        setErrorMessage(
          typeof detail === "string"
            ? detail
            : "Please check the entered property information.",
        );
      } else {
        setErrorMessage(
          "The property could not be created.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold text-[#ff385c]"
          >
            airbnb
          </Link>

          <Link
            href="/host"
            className="rounded-full border px-5 py-2 text-sm font-semibold"
          >
            Back to dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-3xl font-semibold">
          Add a new property
        </h1>

        <p className="mt-2 text-neutral-600">
          Enter the information guests will see on the listing.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-8 rounded-2xl border bg-white p-7"
        >
          <section>
            <h2 className="text-xl font-semibold">
              Basic information
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-sm font-semibold">
                  Property title
                </span>

                <input
                  required
                  minLength={5}
                  value={form.title}
                  onChange={(event) =>
                    updateField("title", event.target.value)
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
                  placeholder="Modern apartment near the city centre"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="text-sm font-semibold">
                  Description
                </span>

                <textarea
                  required
                  minLength={20}
                  rows={5}
                  value={form.description}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-neutral-900"
                  placeholder="Describe the property and what makes it special."
                />
              </label>

              <label>
                <span className="text-sm font-semibold">
                  Property type
                </span>

                <select
                  value={form.property_type}
                  onChange={(event) =>
                    updateField(
                      "property_type",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                >
                  <option>Apartment</option>
                  <option>Villa</option>
                  <option>Cabin</option>
                  <option>Cottage</option>
                  <option>House</option>
                  <option>Loft</option>
                  <option>Suite</option>
                  <option>Heritage home</option>
                </select>
              </label>

              <label>
                <span className="text-sm font-semibold">
                  Country
                </span>

                <input
                  required
                  value={form.country}
                  onChange={(event) =>
                    updateField("country", event.target.value)
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                />
              </label>

              <label>
                <span className="text-sm font-semibold">
                  City
                </span>

                <input
                  required
                  value={form.city}
                  onChange={(event) =>
                    updateField("city", event.target.value)
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                  placeholder="Delhi"
                />
              </label>

              <label>
                <span className="text-sm font-semibold">
                  Location
                </span>

                <input
                  required
                  value={form.location}
                  onChange={(event) =>
                    updateField(
                      "location",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                  placeholder="Connaught Place"
                />
              </label>
            </div>
          </section>

          <section className="border-t pt-8">
            <h2 className="text-xl font-semibold">
              Price and capacity
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <label>
                <span className="text-sm font-semibold">
                  Price per night
                </span>

                <input
                  required
                  type="number"
                  min="1"
                  value={form.price_per_night}
                  onChange={(event) =>
                    updateField(
                      "price_per_night",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                />
              </label>

              <label>
                <span className="text-sm font-semibold">
                  Cleaning fee
                </span>

                <input
                  required
                  type="number"
                  min="0"
                  value={form.cleaning_fee}
                  onChange={(event) =>
                    updateField(
                      "cleaning_fee",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                />
              </label>

              <label>
                <span className="text-sm font-semibold">
                  Maximum guests
                </span>

                <input
                  required
                  type="number"
                  min="1"
                  value={form.max_guests}
                  onChange={(event) =>
                    updateField(
                      "max_guests",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                />
              </label>

              <label>
                <span className="text-sm font-semibold">
                  Bedrooms
                </span>

                <input
                  required
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={(event) =>
                    updateField(
                      "bedrooms",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                />
              </label>

              <label>
                <span className="text-sm font-semibold">
                  Beds
                </span>

                <input
                  required
                  type="number"
                  min="1"
                  value={form.beds}
                  onChange={(event) =>
                    updateField("beds", event.target.value)
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                />
              </label>

              <label>
                <span className="text-sm font-semibold">
                  Bathrooms
                </span>

                <input
                  required
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={form.bathrooms}
                  onChange={(event) =>
                    updateField(
                      "bathrooms",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                />
              </label>
            </div>
          </section>

          <section className="border-t pt-8">
            <h2 className="text-xl font-semibold">
              Photos and amenities
            </h2>

            <div className="mt-5 space-y-5">
              <label className="block">
                <span className="text-sm font-semibold">
                  Image URLs
                </span>

                <textarea
                  required
                  rows={3}
                  value={form.image_urls}
                  onChange={(event) =>
                    updateField(
                      "image_urls",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                  placeholder="Paste one or more image URLs separated by commas"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold">
                  Amenities
                </span>

                <textarea
                  rows={3}
                  value={form.amenities}
                  onChange={(event) =>
                    updateField(
                      "amenities",
                      event.target.value,
                    )
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                  placeholder="WiFi, Kitchen, Air conditioning, Parking"
                />
              </label>
            </div>
          </section>

          {errorMessage && (
            <div className="rounded-xl bg-red-50 p-4 text-red-700">
              {errorMessage}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t pt-6">
            <Link
              href="/host"
              className="rounded-xl border px-6 py-3 font-semibold"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#ff385c] px-6 py-3 font-semibold text-white disabled:bg-neutral-300"
            >
              {submitting
                ? "Creating property..."
                : "Create property"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}