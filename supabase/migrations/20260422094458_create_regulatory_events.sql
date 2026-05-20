/*
  # Regulatory Defense Events

  1. New Tables
    - `regulatory_events`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users) — owning user
      - `title` (text) — event headline
      - `source` (text) — origin (compliance, carbon_model, scenario, telemetry, underwriting)
      - `jurisdiction` (text) — e.g. NYC, California, EU, UAE, Global
      - `asset_label` (text)
      - `asset_type` (text) — office, industrial, logistics, residential, mixed_use
      - `severity` (text) — info / warning / critical
      - `financial_consequence` (text) — e.g. "+$1.8M annual NOI protected"
      - `noi_delta_usd` (numeric) — optional signed USD NOI impact
      - `value_delta_usd` (numeric) — optional signed USD stabilized value impact
      - `created_at` (timestamptz)

  2. Security
    - RLS enabled. Each authenticated user can only read/write their own rows.
    - No public access.
*/

CREATE TABLE IF NOT EXISTS regulatory_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'compliance',
  jurisdiction text NOT NULL DEFAULT 'Global',
  asset_label text NOT NULL DEFAULT '',
  asset_type text NOT NULL DEFAULT 'office',
  severity text NOT NULL DEFAULT 'info',
  financial_consequence text NOT NULL DEFAULT '',
  noi_delta_usd numeric NOT NULL DEFAULT 0,
  value_delta_usd numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE regulatory_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own regulatory events"
  ON regulatory_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own regulatory events"
  ON regulatory_events FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own regulatory events"
  ON regulatory_events FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own regulatory events"
  ON regulatory_events FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_regulatory_events_user_id ON regulatory_events(user_id);
CREATE INDEX IF NOT EXISTS idx_regulatory_events_created_at ON regulatory_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_regulatory_events_jurisdiction ON regulatory_events(jurisdiction);
CREATE INDEX IF NOT EXISTS idx_regulatory_events_severity ON regulatory_events(severity);
