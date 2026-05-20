/*
  # Resilience Alpha Events

  1. New Tables
    - `resilience_events`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users) — owning user
      - `title` (text) — event headline
      - `source` (text) — origin model (structural, telemetry, underwriting, scenario, mitigation)
      - `hazard` (text) — hazard context (wind, flood, wildfire, earthquake, heat, none)
      - `severity` (text) — info / warning / critical
      - `asset_label` (text) — asset / project
      - `geography` (text)
      - `financial_consequence` (text) — e.g. "Projected loss severity reduced"
      - `risk_consequence` (text) — e.g. "Underwriting confidence improved"
      - `loss_delta_bps` (integer) — optional signed basis-point impact on loss
      - `premium_delta_usd` (numeric) — optional signed USD premium impact
      - `created_at` (timestamptz)

  2. Security
    - RLS enabled. Each authenticated user can only read/write their own rows.
    - No public access.
*/

CREATE TABLE IF NOT EXISTS resilience_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'telemetry',
  hazard text NOT NULL DEFAULT 'none',
  severity text NOT NULL DEFAULT 'info',
  asset_label text NOT NULL DEFAULT '',
  geography text NOT NULL DEFAULT '',
  financial_consequence text NOT NULL DEFAULT '',
  risk_consequence text NOT NULL DEFAULT '',
  loss_delta_bps integer NOT NULL DEFAULT 0,
  premium_delta_usd numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE resilience_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own resilience events"
  ON resilience_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own resilience events"
  ON resilience_events FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resilience events"
  ON resilience_events FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own resilience events"
  ON resilience_events FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_resilience_events_user_id ON resilience_events(user_id);
CREATE INDEX IF NOT EXISTS idx_resilience_events_created_at ON resilience_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_resilience_events_hazard ON resilience_events(hazard);
CREATE INDEX IF NOT EXISTS idx_resilience_events_severity ON resilience_events(severity);
