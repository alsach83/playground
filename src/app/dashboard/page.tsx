import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Main OKR dashboard: summary of active cycle, objective counts by status,
 * and quick links to objectives and teams.
 */
export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();

  const [cycleRes, objectivesRes] = await Promise.all([
    supabase
      .from("cycles")
      .select("id, name, start_date, end_date")
      .eq("is_active", true)
      .limit(1)
      .single(),
    supabase.from("objectives").select("id, status"),
  ]);

  const activeCycle = cycleRes.data;
  const objectives = objectivesRes.data ?? [];
  const byStatus = objectives.reduce(
    (acc, o) => {
      acc[o.status] = (acc[o.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
      <p className="mt-1 text-sm text-gray-500">
        Overview of OKR health and current cycle.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Active cycle */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-medium text-gray-500">Active cycle</h2>
          {activeCycle ? (
            <>
              <p className="mt-1 text-lg font-semibold text-gray-900">
                {activeCycle.name}
              </p>
              <p className="mt-0.5 text-sm text-gray-600">
                {formatDate(activeCycle.start_date)} –{" "}
                {formatDate(activeCycle.end_date)}
              </p>
            </>
          ) : (
            <p className="mt-1 text-gray-600">No active cycle</p>
          )}
        </div>

        {/* Objectives summary */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-medium text-gray-500">Objectives</h2>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {objectives.length} total
          </p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
            <span className="text-emerald-600">
              On track: {byStatus["on_track"] ?? 0}
            </span>
            <span className="text-amber-600">
              At risk: {byStatus["at_risk"] ?? 0}
            </span>
            <span className="text-red-600">Behind: {byStatus["behind"] ?? 0}</span>
            <span className="text-gray-600">
              Complete: {byStatus["complete"] ?? 0}
            </span>
          </div>
        </div>

        {/* Quick links */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-2">
          <h2 className="text-sm font-medium text-gray-500">Quick links</h2>
          <ul className="mt-3 flex flex-wrap gap-3">
            <li>
              <Link
                href="/dashboard/objectives"
                className="text-sm font-medium text-[#1B3A5C] hover:underline"
              >
                View all objectives →
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/teams"
                className="text-sm font-medium text-[#1B3A5C] hover:underline"
              >
                Teams →
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
