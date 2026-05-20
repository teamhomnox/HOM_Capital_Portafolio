/*
  # Portfolio Simulations

  1. New Tables
    - `portfolio_simulations`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text) - scenario name
      - `total_capital` (numeric) - total capital in $M
      - `target_risk` (numeric) - target risk score 0-100
      - `concentration_limit` (numeric) - max % in single asset
      - `allocations` (jsonb) - array of { asset_id, weight }
      - `metrics` (jsonb) - snapshot of weighted metrics
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `portfolio_simulations`
    - Users can only access their own simulations
*/

CREATE TABLE IF NOT EXISTS portfolio_simulations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Untitled Scenario',
  total_capital numeric NOT NULL DEFAULT 0,
  target_risk numeric NOT NULL DEFAULT 50,
  concentration_limit numeric NOT NULL DEFAULT 25,
  allocations jsonb NOT NULL DEFAULT '[]'::jsonb,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE portfolio_simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own simulations"
  ON portfolio_simulations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own simulations"
  ON portfolio_simulations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own simulations"
  ON portfolio_simulations FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own simulations"
  ON portfolio_simulations FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_portfolio_simulations_user_id ON portfolio_simulations(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_simulations_created_at ON portfolio_simulations(created_at DESC);
