import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ObjectivesView } from "./ObjectivesView";
import type { ObjectiveWithRelations } from "./ObjectivesView";
import type { Team } from "@/types/database";

/**
 * Objectives list page: fetches objectives with team and cycle names and key result
 * progress, plus teams and active cycle for the Add Objective form. Each objective
 * card links to /dashboard/objectives/[id].
 */
export default async function ObjectivesPage() {
  const supabase = await createServerSupabaseClient();

  const [objectivesRes, teamsRes, cycleRes] = await Promise.all([
    supabase
      .from("objectives")
      .select(
        "id, title, description, cycle_id, team_id, owner_name, status, created_at, updated_at, teams(name, color), cycles(name), key_results(target_value, current_value)"
      )
      .order("created_at", { ascending: false }),
    supabase.from("teams").select("id, name, color").order("name"),
    supabase
      .from("cycles")
      .select("id, name")
      .eq("is_active", true)
      .limit(1)
      .single(),
  ]);

  const objectives = (objectivesRes.data ?? []) as unknown as ObjectiveWithRelations[];
  const teams = (teamsRes.data ?? []) as unknown as Team[];
  const activeCycle = cycleRes.data;

  if (objectivesRes.error) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-semibold text-gray-900">Objectives</h1>
        <p className="mt-4 text-red-600">
          Failed to load objectives. Check your Supabase connection and .env.local.
        </p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-gray-900">Objectives</h1>
      <p className="mt-1 text-sm text-gray-500">
        View and filter objectives by team and status.
      </p>

      <div className="mt-6">
        <ObjectivesView
          objectives={objectives}
          teams={teams}
          activeCycleId={activeCycle?.id ?? null}
          activeCycleName={activeCycle?.name ?? null}
        />
      </div>
    </div>
  );
}
