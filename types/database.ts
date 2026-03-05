/**
 * Hapana OKR Platform — Database types
 * Mirrors the Supabase/PostgreSQL schema in supabase/migrations/001_initial_schema.sql
 */

// =============================================================================
// ENUMS (match DB CHECK constraints)
// =============================================================================

export type ObjectiveStatus = 'on_track' | 'at_risk' | 'behind' | 'complete';
export type KeyResultStatus = 'on_track' | 'at_risk' | 'behind' | 'complete';
export type KeyResultUnit = '%' | '$' | 'number';
export type CheckInStatus = 'on_track' | 'at_risk' | 'behind';

// =============================================================================
// TABLE ROW TYPES
// =============================================================================

/** teams — Department/team groupings (Product, Engineering, etc.) */
export interface Team {
  id: string;
  name: string;
  color: string | null;
  created_at: string;
}

/** cycles — Quarterly OKR periods (e.g. Q1 2026) */
export interface Cycle {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
}

/** objectives — High-level goals within a cycle, owned by a team */
export interface Objective {
  id: string;
  title: string;
  description: string | null;
  cycle_id: string;
  team_id: string;
  owner_name: string | null;
  status: ObjectiveStatus;
  created_at: string;
  updated_at: string;
}

/** key_results — Measurable outcomes under an objective */
export interface KeyResult {
  id: string;
  objective_id: string;
  title: string;
  target_value: number;
  current_value: number;
  unit: KeyResultUnit;
  status: KeyResultStatus;
  created_at: string;
  updated_at: string;
}

/** checkins — Weekly progress updates on a key result */
export interface CheckIn {
  id: string;
  key_result_id: string;
  value: number;
  status: CheckInStatus;
  note: string | null;
  created_at: string;
}

// =============================================================================
// INSERT TYPES (for creating new rows; id and timestamps optional)
// =============================================================================

export interface TeamInsert {
  id?: string;
  name: string;
  color?: string | null;
  created_at?: string;
}

export interface CycleInsert {
  id?: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active?: boolean;
  created_at?: string;
}

export interface ObjectiveInsert {
  id?: string;
  title: string;
  description?: string | null;
  cycle_id: string;
  team_id: string;
  owner_name?: string | null;
  status?: ObjectiveStatus;
  created_at?: string;
  updated_at?: string;
}

export interface KeyResultInsert {
  id?: string;
  objective_id: string;
  title: string;
  target_value: number;
  current_value?: number;
  unit?: KeyResultUnit;
  status?: KeyResultStatus;
  created_at?: string;
  updated_at?: string;
}

export interface CheckInInsert {
  id?: string;
  key_result_id: string;
  value: number;
  status: CheckInStatus;
  note?: string | null;
  created_at?: string;
}

// =============================================================================
// UPDATE TYPES (partial; only include fields that can be updated)
// =============================================================================

export interface TeamUpdate {
  name?: string;
  color?: string | null;
}

export interface CycleUpdate {
  name?: string;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
}

export interface ObjectiveUpdate {
  title?: string;
  description?: string | null;
  cycle_id?: string;
  team_id?: string;
  owner_name?: string | null;
  status?: ObjectiveStatus;
}

export interface KeyResultUpdate {
  title?: string;
  target_value?: number;
  current_value?: number;
  unit?: KeyResultUnit;
  status?: KeyResultStatus;
}

export interface CheckInUpdate {
  value?: number;
  status?: CheckInStatus;
  note?: string | null;
}
