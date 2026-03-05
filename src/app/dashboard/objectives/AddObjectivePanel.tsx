"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Team } from "@/types/database";
import type { ObjectiveStatus } from "@/types/database";

const STATUS_OPTIONS: { value: ObjectiveStatus; label: string }[] = [
  { value: "on_track", label: "On track" },
  { value: "at_risk", label: "At risk" },
  { value: "behind", label: "Behind" },
];

export function AddObjectivePanel({
  isOpen,
  onClose,
  teams,
  activeCycleId,
  activeCycleName,
}: {
  isOpen: boolean;
  onClose: () => void;
  teams: Team[];
  activeCycleId: string | null;
  activeCycleName: string | null;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeCycleId) return;
    setError(null);
    const form = e.currentTarget;
    const title = (form.elements.namedItem("title") as HTMLInputElement).value.trim();
    const description = (form.elements.namedItem("description") as HTMLTextAreaElement).value.trim() || null;
    const team_id = (form.elements.namedItem("team_id") as HTMLSelectElement).value;
    const owner_name = (form.elements.namedItem("owner_name") as HTMLInputElement).value.trim();
    const status = (form.elements.namedItem("status") as HTMLSelectElement).value as ObjectiveStatus;

    if (!title || !owner_name || !team_id) return;

    setSubmitting(true);
    const supabase = createBrowserSupabaseClient();
    const { error: insertError } = await supabase.from("objectives").insert({
      title,
      description,
      cycle_id: activeCycleId,
      team_id,
      owner_name,
      status,
    });

    if (insertError) {
      setError(insertError.message);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onClose();
    router.refresh();
  }

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40"
        aria-hidden
        onClick={onClose}
      />
      <div
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-xl sm:w-[28rem]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-objective-title"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 id="add-objective-title" className="text-lg font-semibold text-gray-900">
            Add objective
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1B3A5C]"
            aria-label="Close"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-auto px-6 py-4">
          <div className="space-y-4">
            <div>
              <label htmlFor="add-obj-title" className="block text-sm font-medium text-gray-700">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="add-obj-title"
                name="title"
                type="text"
                required
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
                placeholder="e.g. Ship new dashboard experience"
              />
            </div>
            <div>
              <label htmlFor="add-obj-description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                id="add-obj-description"
                name="description"
                rows={3}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
                placeholder="Optional context or success criteria"
              />
            </div>
            <div>
              <label htmlFor="add-obj-team" className="block text-sm font-medium text-gray-700">
                Team <span className="text-red-500">*</span>
              </label>
              <select
                id="add-obj-team"
                name="team_id"
                required
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
              >
                <option value="">Select team</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="add-obj-owner" className="block text-sm font-medium text-gray-700">
                Owner name <span className="text-red-500">*</span>
              </label>
              <input
                id="add-obj-owner"
                name="owner_name"
                type="text"
                required
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
                placeholder="e.g. Jane Smith"
              />
            </div>
            <div>
              <label htmlFor="add-obj-status" className="block text-sm font-medium text-gray-700">
                Status
              </label>
              <select
                id="add-obj-status"
                name="status"
                defaultValue="on_track"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-sm font-medium text-gray-700">Cycle</span>
              <p className="mt-1 text-sm text-gray-600">
                {activeCycleName ?? "No active cycle — set one in your database."}
              </p>
              {!activeCycleId && (
                <p className="mt-1 text-sm text-amber-600">
                  You need an active cycle to add objectives.
                </p>
              )}
            </div>
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1B3A5C] focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !activeCycleId}
              className="rounded-lg bg-[#1B3A5C] px-4 py-2 text-sm font-medium text-white hover:bg-[#244a6f] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#1B3A5C] focus:ring-offset-2"
            >
              {submitting ? "Adding…" : "Add objective"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
