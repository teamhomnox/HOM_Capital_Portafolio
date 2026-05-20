/*
  # Execution Telemetry Events

  1. New Tables
    - `telemetry_events`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users) — owner of the saved event log
      - `title` (text) — event headline
      - `source_layer` (text) — which execution layer emitted the event
        (robotic_print, material_feed, structural_qa, orchestration, supplier)
      - `severity` (text) — info / warning / critical
      - `asset_label` (text) — asset / project context
      - `region` (text)
      - `operational_consequence` (text) — effect on operations
      - `capital_consequence` (text) — effect on schedule / capital
      - `confidence` (numeric) — live confidence score at event time (0-100)
      - `created_at` (timestamptz)

  2. Security
    - RLS enabled; users can only see and write their own telemetry entries.
    - No public read. Each policy scoped by auth.uid().
*/

CREATE TABLE IF NOT EXISTS telemetry_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  source_layer text NOT NULL DEFAULT 'orchestration',
  severity text NOT NULL DEFAULT 'info',
  asset_label text NOT NULL DEFAULT '',
  region text NOT NULL DEFAULT '',
  operational_consequence text NOT NULL DEFAULT '',
  capital_consequence text NOT NULL DEFAULT '',
  confidence numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE telemetry_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own telemetry events"
  ON telemetry_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own telemetry events"
  ON telemetry_events FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own telemetry events"
  ON telemetry_events FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own telemetry events"
  ON telemetry_events FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_telemetry_events_user_id ON telemetry_events(user_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_created_at ON telemetry_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_severity ON telemetry_events(severity);
