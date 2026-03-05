"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { KeyResult } from "@/types/database";
import type { CheckIn } from "@/types/database";
import type { KeyResultStatus } from "@/types/database";
import type { CheckInStatus } from "@/types/database";

/** Key result with check-ins already sorted by created_at desc, limited to last 3. */
export interface KeyResultWithCheckIns extends KeyResult {
  checkins: CheckIn[];
}

const KR_STATUS_STYLES: Record<
  KeyResultStatus,
  { label: string; className: string }
> = {
  on_track: { label: "On track", className: "bg-emerald-100 text-emerald-800" },
  at_risk: { label: "At risk", className: "bg-amber-100 text-amber-800" },
  behind: { label: "Behind", className: "bg-red-100 text-red-800" },
  complete: { label: "Complete", className: "bg-gray-100 text-gray-700" },
};

const CHECKIN_STATUS_STYLES: Record<
  CheckInStatus,
  { label: string; className: string }
> = {
  on_track: { label: "On track", className: "bg-emerald-100 text-emerald-800" },
  at_risk: { label: "At risk", className: "bg-amber-100 text-amber-800" },
  behind: { label: "Behind", className: "bg-red-100 text-red-800" },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function KeyResultCard({
  keyResult,
}: {
  keyResult: KeyResultWithCheckIns;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const target = Number(keyResult.target_value);
  const current = Number(keyResult.current_value);
  const progressPct = target > 0 ? Math.round((current / target) * 100) : 0;
  const statusStyle = KR_STATUS_STYLES[keyResult.status];
  const unit = keyResult.unit ?? "number";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const value = Number((form.elements.namedItem("value") as HTMLInputElement).value);
    const status = (form.elements.namedItem("status") as HTMLSelectElement)
      .value as CheckInStatus;
    const note = (form.elements.namedItem("note") as HTMLTextAreaElement).value.trim() || null;

    setSubmitting(true);
    const supabase = createBrowserSupabaseClient();

    const { error: insertError } = await supabase.from("checkins").insert({
      key_result_id: keyResult.id,
      value,
      status,
      note,
    });

    if (insertError) {
      setError(insertError.message);
      setSubmitting(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("key_results")
      .update({ current_value: value, status })
      .eq("id", keyResult.id);

    if (updateError) {
      setError(updateError.message);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    setShowForm(false);
    router.refresh();
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-gray-900">{keyResult.title}</h3>

      <div className="mt-3 flex items-center gap-2">
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle.className}`}
        >
          {statusStyle.label}
        </span>
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-sm text-gray-500">
          <span>
            {current} / {target}
            {unit !== "number" ? ` ${unit}` : ""}
          </span>
          <span>{progressPct}%</span>
        </div>
        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-[#1B3A5C] transition-[width]"
            style={{ width: `${Math.min(100, progressPct)}%` }}
          />
        </div>
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="text-sm font-medium text-[#1B3A5C] hover:underline"
        >
          {showForm ? "Cancel" : "Add check-in"}
        </button>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`kr-${keyResult.id}-value`} className="block text-sm font-medium text-gray-700">
                  Value
                </label>
                <input
                  id={`kr-${keyResult.id}-value`}
                  name="value"
                  type="number"
                  step={unit === "%" ? 1 : unit === "$" ? 0.01 : 1}
                  min={0}
                  defaultValue={current}
                  required
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
                />
              </div>
              <div>
                <label htmlFor={`kr-${keyResult.id}-status`} className="block text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  id={`kr-${keyResult.id}-status`}
                  name="status"
                  defaultValue="on_track"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
                >
                  <option value="on_track">On track</option>
                  <option value="at_risk">At risk</option>
                  <option value="behind">Behind</option>
                </select>
              </div>
            </div>
            <div className="mt-3">
              <label htmlFor={`kr-${keyResult.id}-note`} className="block text-sm font-medium text-gray-700">
                Note
              </label>
              <textarea
                id={`kr-${keyResult.id}-note`}
                name="note"
                rows={3}
                placeholder="What happened this week?"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
              />
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <div className="mt-3">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#1B3A5C] px-4 py-2 text-sm font-medium text-white hover:bg-[#244a6f] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#1B3A5C] focus:ring-offset-2"
              >
                {submitting ? "Saving…" : "Save check-in"}
              </button>
            </div>
          </form>
        )}
      </div>

      {keyResult.checkins.length > 0 && (
        <div className="mt-4 border-t border-gray-100 pt-4">
          <h4 className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Recent check-ins
          </h4>
          <ul className="mt-2 space-y-2">
            {keyResult.checkins.map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-start justify-between gap-2 rounded border border-gray-100 bg-gray-50/50 px-3 py-2 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-gray-600">{formatDate(c.created_at)}</span>
                  <span className="font-medium text-gray-900">
                    {Number(c.value)}
                    {unit !== "number" ? ` ${unit}` : ""}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${CHECKIN_STATUS_STYLES[c.status].className}`}
                  >
                    {CHECKIN_STATUS_STYLES[c.status].label}
                  </span>
                </div>
                {c.note && (
                  <p className="w-full text-gray-600 sm:w-auto">{c.note}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
