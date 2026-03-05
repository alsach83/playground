"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AddObjectivePanel } from "./AddObjectivePanel";
import type { ObjectiveStatus } from "@/types/database";
import type { Team } from "@/types/database";

/**
 * One objective row as returned by Supabase with joined team, cycle, and key_results.
 */
export interface ObjectiveWithRelations {
  id: string;
  title: string;
  description: string | null;
  cycle_id: string;
  team_id: string;
  owner_name: string | null;
  status: ObjectiveStatus;
  created_at: string;
  updated_at: string;
  teams: { name: string; color: string | null } | null;
  cycles: { name: string } | null;
  key_results: { target_value: number; current_value: number }[] | null;
}

/** Average progress across key results: mean of (current_value / target_value), 0–100. */
function getAverageProgress(krs: ObjectiveWithRelations["key_results"]): number {
  if (!krs?.length) return 0;
  let sum = 0;
  let count = 0;
  for (const kr of krs) {
    if (kr.target_value > 0) {
      sum += Number(kr.current_value) / Number(kr.target_value);
      count++;
    }
  }
  if (count === 0) return 0;
  return Math.round((sum / count) * 100);
}

const STATUS_STYLES: Record<
  ObjectiveStatus,
  { label: string; className: string }
> = {
  on_track: { label: "On track", className: "bg-emerald-100 text-emerald-800" },
  at_risk: { label: "At risk", className: "bg-amber-100 text-amber-800" },
  behind: { label: "Behind", className: "bg-red-100 text-red-800" },
  complete: { label: "Complete", className: "bg-gray-100 text-gray-700" },
};

export function ObjectivesView({
  objectives,
  teams,
  activeCycleId,
  activeCycleName,
}: {
  objectives: ObjectiveWithRelations[];
  teams: Team[];
  activeCycleId: string | null;
  activeCycleName: string | null;
}) {
  const [teamFilter, setTeamFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [addPanelOpen, setAddPanelOpen] = useState(false);

  const filtered = useMemo(() => {
    return objectives.filter((o) => {
      if (teamFilter && o.team_id !== teamFilter) return false;
      if (statusFilter && o.status !== statusFilter) return false;
      return true;
    });
  }, [objectives, teamFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Filter bar + Add Objective */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
            aria-label="Filter by team"
          >
            <option value="">All teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="on_track">On track</option>
            <option value="at_risk">At risk</option>
            <option value="behind">Behind</option>
            <option value="complete">Complete</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => setAddPanelOpen(true)}
          className="rounded-lg bg-[#1B3A5C] px-4 py-2 text-sm font-medium text-white hover:bg-[#244a6f] focus:outline-none focus:ring-2 focus:ring-[#1B3A5C] focus:ring-offset-2"
        >
          Add Objective
        </button>
      </div>

      <AddObjectivePanel
        isOpen={addPanelOpen}
        onClose={() => setAddPanelOpen(false)}
        teams={teams}
        activeCycleId={activeCycleId}
        activeCycleName={activeCycleName}
      />

      {/* Cards or empty state */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50/50 py-16 text-center">
          <p className="text-gray-600">
            {objectives.length === 0
              ? "No objectives yet."
              : "No objectives match your filters."}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {objectives.length === 0
              ? "Add an objective to get started."
              : "Try changing the team or status filter."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
          {filtered.map((obj) => {
            const teamName = obj.teams?.name ?? "—";
            const teamColor = obj.teams?.color ?? "#94a3b8";
            const cycleName = obj.cycles?.name ?? "—";
            const progress = getAverageProgress(obj.key_results);
            const statusStyle = STATUS_STYLES[obj.status];
            return (
              <li key={obj.id}>
                <Link
                  href={`/dashboard/objectives/${obj.id}`}
                  className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <h3 className="font-semibold text-gray-900">{obj.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: teamColor }}
                        aria-hidden
                      />
                      {teamName}
                    </span>
                    <span aria-hidden>·</span>
                    <span>{cycleName}</span>
                    {obj.owner_name && (
                      <>
                        <span aria-hidden>·</span>
                        <span>{obj.owner_name}</span>
                      </>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle.className}`}
                    >
                      {statusStyle.label}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-[#1B3A5C] transition-[width]"
                        style={{ width: `${Math.min(100, progress)}%` }}
                      />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
