"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteListing } from "@/services/api";

interface HostPropertyActionsProps {
  listingId: number;
  hostId: number;
  listingTitle: string;
}

export default function HostPropertyActions({
  listingId,
  hostId,
  listingTitle,
}: HostPropertyActionsProps) {
  const router = useRouter();

  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${listingTitle}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setDeleting(true);
    setErrorMessage("");

    try {
      await deleteListing(listingId, hostId);
      router.refresh();
    } catch {
      setErrorMessage(
        "The property could not be deleted.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <Link
          href={`/host/edit-property/${listingId}`}
          className="flex-1 rounded-lg border px-3 py-2 text-center text-sm font-semibold hover:bg-neutral-50"
        >
          Edit
        </Link>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="flex-1 rounded-lg border px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>

      {errorMessage && (
        <p className="mt-2 text-xs text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}