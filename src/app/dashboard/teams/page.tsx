import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Team } from "@/types/database";
import type { ObjectiveStatus } from "@/types/database";

/** Objective with team_id and key results for progress. */
interface ObjectiveWithProgress {
  id: string;
  title: string;
  status: ObjectiveStatus;
  team_id: string;
  key_results: { target_value: number; current_value: number }[] | null;
}

/** Average progress across key results: mean of (current_value / target_value), 0–100. */
function getAverageProgress(
  krs: ObjectiveWithProgress["key_results"]
): number {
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

type TeamStats = {
  onTrack: number;
  atRisk: number;
  behind: number;
  complete: number;
  objectives: ObjectiveWithProgress[];
  totalProgress: number;
};

/**
 * Teams page: fetches teams and objectives for the active cycle, then shows
 * per-team cards with objective count, status breakdown, progress bar, and
 * objective links.
 */
export default async function TeamsPage() {
  const supabase = await createServerSupabaseClient();

  const [teamsRes, cycleRes] = await Promise.all([
    supabase.from("teams").select("id, name, color").order("name"),
    supabase
      .from("cycles")
      .select("id, name")
      .eq("is_active", true)
      .limit(1)
      .single(),
  ]);

  const teams = (teamsRes.data ?? []) as unknown as Team[];
  const activeCycle = cycleRes.data;

  let objectivesInCycle: ObjectiveWithProgress[] = [];
  if (activeCycle?.id) {
    const { data } = await supabase
      .from("objectives")
      .select("id, title, status, team_id, key_results(target_value, current_value)")
      .eq("cycle_id", activeCycle.id);
    objectivesInCycle = (data ?? []) as unknown as ObjectiveWithProgress[];
  }

  const byTeam = new Map<string, TeamStats>();
  for (const t of teams) {
    byTeam.set(t.id, {
      onTrack: 0,
      atRisk: 0,
      behind: 0,
      complete: 0,
      objectives: [],
      totalProgress: 0,
    });
  }
  for (const o of objectivesInCycle) {
    const row = byTeam.get(o.team_id);
    if (!row) continue;
    row.objectives.push(o);
    if (o.status === "on_track") row.onTrack++;
    else if (o.status === "at_risk") row.atRisk++;
    else if (o.status === "behind") row.behind++;
    else if (o.status === "complete") row.complete++;
    row.totalProgress += getAverageProgress(o.key_results);
  }
  for (const row of byTeam.values()) {
    if (row.objectives.length > 0) {
      row.totalProgress = Math.round(
        row.totalProgress / row.objectives.length
      );
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-gray-900">Teams</h1>
      <p className="mt-1 text-sm text-gray-500">
        OKR health by department for{" "}
        {activeCycle?.name ?? "no active cycle"}.
      </p>

      <ul className="mt-6 grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
        {teams.map((team) => {
          const data = byTeam.get(team.id)!;
          const count = data.objectives.length;
          const progress = data.totalProgress;
          const color = team.color ?? "#94a3b8";
          return (
            <li
              key={team.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-4 w-4 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden
                />
                <h2 className="text-lg font-semibold text-gray-900">
                  {team.name}
                </h2>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                {count} objective{count !== 1 ? "s" : ""} this quarter
              </p>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                <span className="text-emerald-600">
                  On track: {data.onTrack}
                </span>
                <span className="text-amber-600">At risk: {data.atRisk}</span>
                <span className="text-red-600">Behind: {data.behind}</span>
                {data.complete > 0 && (
                  <span className="text-gray-600">
                    Complete: {data.complete}
                  </span>
                )}
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Avg. progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-[#1B3A5C] transition-[width]"
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                </div>
              </div>
              {data.objectives.length > 0 && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Objectives
                  </h3>
                  <ul className="mt-2 space-y-1">
                    {data.objectives.map((obj) => (
                      <li key={obj.id}>
                        <Link
                          href={`/dashboard/objectives/${obj.id}`}
                          className="text-sm font-medium text-[#1B3A5C] hover:underline"
                        >
                          {obj.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
