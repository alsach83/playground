-- Hapana OKR Platform — Initial Schema
-- Run this migration to create tables and seed data.

-- Enable UUID extension (usually available in Supabase by default)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- TABLES
-- =============================================================================

-- 1. teams — Department/team groupings (Product, Engineering, etc.)
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. cycles — Quarterly OKR periods (e.g. Q1 2026)
CREATE TABLE cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT cycles_dates_valid CHECK (end_date >= start_date)
);

-- 3. objectives — High-level goals within a cycle, owned by a team
CREATE TABLE objectives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  cycle_id UUID NOT NULL REFERENCES cycles(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE RESTRICT,
  owner_name TEXT,
  status TEXT NOT NULL DEFAULT 'on_track' CHECK (status IN ('on_track', 'at_risk', 'behind', 'complete')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. key_results — Measurable outcomes under an objective
CREATE TABLE key_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  objective_id UUID NOT NULL REFERENCES objectives(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_value NUMERIC NOT NULL,
  current_value NUMERIC NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'number' CHECK (unit IN ('%', '$', 'number')),
  status TEXT NOT NULL DEFAULT 'on_track' CHECK (status IN ('on_track', 'at_risk', 'behind', 'complete')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. checkins — Weekly progress updates on a key result
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_result_id UUID NOT NULL REFERENCES key_results(id) ON DELETE CASCADE,
  value NUMERIC NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('on_track', 'at_risk', 'behind')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- INDEXES (for common queries)
-- =============================================================================
CREATE INDEX idx_objectives_cycle_id ON objectives(cycle_id);
CREATE INDEX idx_objectives_team_id ON objectives(team_id);
CREATE INDEX idx_key_results_objective_id ON key_results(objective_id);
CREATE INDEX idx_checkins_key_result_id ON checkins(key_result_id);

-- =============================================================================
-- TRIGGER: auto-update updated_at on objectives and key_results
-- =============================================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER objectives_updated_at
  BEFORE UPDATE ON objectives
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER key_results_updated_at
  BEFORE UPDATE ON key_results
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- SEED DATA
-- =============================================================================

-- 6 teams with distinct hex colors
INSERT INTO teams (id, name, color) VALUES
  ('a0000001-0001-4000-8000-000000000001', 'Product', '#6366f1'),
  ('a0000001-0001-4000-8000-000000000002', 'Engineering', '#22c55e'),
  ('a0000001-0001-4000-8000-000000000003', 'Sales', '#f59e0b'),
  ('a0000001-0001-4000-8000-000000000004', 'Customer Success', '#06b6d4'),
  ('a0000001-0001-4000-8000-000000000005', 'Marketing', '#ec4899'),
  ('a0000001-0001-4000-8000-000000000006', 'Operations', '#8b5cf6');

-- 1 active cycle: Q1 2026
INSERT INTO cycles (id, name, start_date, end_date, is_active) VALUES
  ('b0000001-0001-4000-8000-000000000001', 'Q1 2026', '2026-01-01', '2026-03-31', true);

-- 3 sample objectives with key results (using fixed UUIDs for deterministic seed)
-- Objective 1: Product
INSERT INTO objectives (id, title, description, cycle_id, team_id, owner_name, status) VALUES
  ('c0000001-0001-4000-8000-000000000001', 'Ship new dashboard experience', 'Deliver the redesigned member dashboard to improve engagement metrics.', 'b0000001-0001-4000-8000-000000000001', 'a0000001-0001-4000-8000-000000000001', 'Jane Smith', 'on_track');

INSERT INTO key_results (id, objective_id, title, target_value, current_value, unit, status) VALUES
  ('d0000001-0001-4000-8000-000000000001', 'c0000001-0001-4000-8000-000000000001', 'Complete design handoff', 1, 1, 'number', 'complete'),
  ('d0000001-0001-4000-8000-000000000002', 'c0000001-0001-4000-8000-000000000001', 'Dashboard page load < 2s (p95)', 2, 1.8, 'number', 'on_track'),
  ('d0000001-0001-4000-8000-000000000003', 'c0000001-0001-4000-8000-000000000001', 'User satisfaction score', 85, 72, '%', 'at_risk');

-- Objective 2: Engineering
INSERT INTO objectives (id, title, description, cycle_id, team_id, owner_name, status) VALUES
  ('c0000001-0001-4000-8000-000000000002', 'Improve platform reliability', 'Reduce incidents and improve uptime for core APIs.', 'b0000001-0001-4000-8000-000000000001', 'a0000001-0001-4000-8000-000000000002', 'Alex Chen', 'on_track');

INSERT INTO key_results (id, objective_id, title, target_value, current_value, unit, status) VALUES
  ('d0000001-0001-4000-8000-000000000004', 'c0000001-0001-4000-8000-000000000002', 'API uptime (SLA)', 99.9, 99.7, '%', 'on_track'),
  ('d0000001-0001-4000-8000-000000000005', 'c0000001-0001-4000-8000-000000000002', 'P0 incidents this quarter', 0, 0, 'number', 'on_track');

-- Objective 3: Customer Success
INSERT INTO objectives (id, title, description, cycle_id, team_id, owner_name, status) VALUES
  ('c0000001-0001-4000-8000-000000000003', 'Increase customer health scores', 'Drive adoption and reduce churn through proactive success plays.', 'b0000001-0001-4000-8000-000000000001', 'a0000001-0001-4000-8000-000000000004', 'Sam Rivera', 'at_risk');

INSERT INTO key_results (id, objective_id, title, target_value, current_value, unit, status) VALUES
  ('d0000001-0001-4000-8000-000000000006', 'c0000001-0001-4000-8000-000000000003', 'Accounts with health score > 80', 120, 89, 'number', 'at_risk'),
  ('d0000001-0001-4000-8000-000000000007', 'c0000001-0001-4000-8000-000000000003', 'Quarterly churn rate', 3, 2.1, '%', 'on_track');

-- Sample check-ins on a couple of key results
INSERT INTO checkins (key_result_id, value, status, note) VALUES
  ('d0000001-0001-4000-8000-000000000002', 1.5, 'on_track', 'Caching layer deployed; p95 at 2.1s, targeting 1.8s next week.'),
  ('d0000001-0001-4000-8000-000000000006', 75, 'at_risk', 'Onboarding cohort smaller than planned; pushing QBRs to improve scores.');
