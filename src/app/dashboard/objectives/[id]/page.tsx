import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { KeyResultCard } from "./KeyResultCard";
import type { ObjectiveStatus } from "@/types/database";
import type { KeyResult } from "@/types/database";
import type { CheckIn } from "@/types/database";

type Props = {
  params: Promise<{ id: string }>;
};

/** Objective row with team, cycle, and key results each with check-ins (from Supabase). */
export interface ObjectiveDetailData {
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
  key_results: (KeyResult & { checkins: CheckIn[] })[] | null;
}

/** Average progress across key results: mean of (current_value / target_value), 0–100. */
function getAverageProgress(krs: ObjectiveDetailData["key_results"]): number {
  if (!krs?.length) return 0;
  let sum = 0;
  let count = 0;
  for (const kr of krs) {
    if (Number(kr.target_value) > 0) {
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

/**
 * Single objective detail page: fetches objective with team, cycle, key results,
 * and check-ins; renders header and key result cards with last 3 check-ins and
 * inline add check-in form.
 */
export default async function ObjectiveDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: row, error } = await supabase
    .from("objectives")
    .select(
      "id, title, description, cycle_id, team_id, owner_name, status, created_at, updated_at, teams(name, color), cycles(name), key_results(*, checkins(*))"
    )
    .eq("id", id)
    .single();

  if (error || !row) {
    notFound();
  }

  const objective = row as unknown as ObjectiveDetailData;
  // Sort check-ins by created_at desc and keep last 3 per key result
  const keyResults = (objective.key_results ?? []).map((kr) => ({
    ...kr,
    checkins: [...(kr.checkins ?? [])]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 3),
  }));

  const teamName = objective.teams?.name ?? "—";
  const teamColor = objective.teams?.color ?? "#94a3b8";
  const cycleName = objective.cycles?.name ?? "—";
  const progress = getAverageProgress(objective.key_results);
  const statusStyle = STATUS_STYLES[objective.status];

  return (
    <div className="p-8">
      <Link
        href="/dashboard/objectives"
        className="text-sm font-medium text-[#1B3A5C] hover:underline"
      >
        ← Back to objectives
      </Link>

      <header className="mt-6">
        <h1 className="text-3xl font-bold text-gray-900">{objective.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
          <span className="flex items-center gap-1.5">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: teamColor }}
              aria-hidden
            />
            {teamName}
          </span>
          <span aria-hidden>·</span>
          <span>{cycleName}</span>
          {objective.owner_name && (
            <>
              <span aria-hidden>·</span>
              <span>{objective.owner_name}</span>
            </>
          )}
        </div>
        <div className="mt-3">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${statusStyle.className}`}
          >
            {statusStyle.label}
          </span>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-500">
            <span>Overall progress</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#1B3A5C] transition-[width]"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
        </div>
      </header>

      <section className="mt-10" aria-label="Key results">
        <h2 className="text-lg font-semibold text-gray-900">Key results</h2>
        <ul className="mt-4 space-y-6">
          {keyResults.map((kr) => (
            <li key={kr.id}>
              <KeyResultCard keyResult={kr} />
            </li>
          ))}
        </ul>
        {keyResults.length === 0 && (
          <p className="mt-4 text-sm text-gray-500">
            No key results yet for this objective.
          </p>
        )}
      </section>
    </div>
  );
}
