/*
  # Capital Allocation Strategies

  1. New Tables
    - `capital_allocation_strategies`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text) - strategy label
      - `total_capital` (numeric) - dollars
      - `target_irr` (numeric)
      - `risk_tolerance` (text) - Low / Balanced / Aggressive
      - `hold_period` (integer) - years
      - `geographies` (jsonb) - array of region codes
      - `asset_types` (jsonb) - array
      - `max_exposure_pct` (numeric)
      - `liquidity_preference` (text)
      - `allocations` (jsonb) - computed deployment rows
      - `summary` (jsonb) - computed portfolio summary metrics
      - `created_at` (timestamptz)

  2. Security
    - RLS enabled; users only see their own strategies
*/

CREATE TABLE IF NOT EXISTS capital_allocation_strategies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Untitled Strategy',
  total_capital numeric NOT NULL DEFAULT 0,
  target_irr numeric NOT NULL DEFAULT 0,
  risk_tolerance text NOT NULL DEFAULT 'Balanced',
  hold_period integer NOT NULL DEFAULT 5,
  geographies jsonb NOT NULL DEFAULT '[]'::jsonb,
  asset_types jsonb NOT NULL DEFAULT '[]'::jsonb,
  max_exposure_pct numeric NOT NULL DEFAULT 20,
  liquidity_preference text NOT NULL DEFAULT 'Core+',
  allocations jsonb NOT NULL DEFAULT '[]'::jsonb,
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE capital_allocation_strategies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own strategies"
  ON capital_allocation_strategies FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own strategies"
  ON capital_allocation_strategies FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own strategies"
  ON capital_allocation_strategies FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own strategies"
  ON capital_allocation_strategies FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_cap_alloc_user_id ON capital_allocation_strategies(user_id);
CREATE INDEX IF NOT EXISTS idx_cap_alloc_created_at ON capital_allocation_strategies(created_at DESC);
