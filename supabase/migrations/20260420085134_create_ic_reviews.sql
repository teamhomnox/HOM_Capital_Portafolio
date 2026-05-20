/*
  # Investment Committee Reviews

  1. New Tables
    - `ic_reviews`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `asset_label` (text) - asset identifier being reviewed
      - `recommendation` (text) - Approve / Review / Decline
      - `confidence_score` (numeric)
      - `base_case_irr` (numeric)
      - `downside_irr` (numeric)
      - `expected_loss` (numeric)
      - `refinance_risk` (text)
      - `capital_efficiency` (numeric)
      - `key_risk` (text)
      - `key_mitigation` (text)
      - `flags` (jsonb) - array of { name, level }
      - `notes` (text)
      - `created_at` (timestamptz)

  2. Security
    - RLS enabled; users only see their own reviews
*/

CREATE TABLE IF NOT EXISTS ic_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  asset_label text NOT NULL DEFAULT '',
  recommendation text NOT NULL DEFAULT 'Review',
  confidence_score numeric NOT NULL DEFAULT 0,
  base_case_irr numeric NOT NULL DEFAULT 0,
  downside_irr numeric NOT NULL DEFAULT 0,
  expected_loss numeric NOT NULL DEFAULT 0,
  refinance_risk text NOT NULL DEFAULT '',
  capital_efficiency numeric NOT NULL DEFAULT 0,
  key_risk text NOT NULL DEFAULT '',
  key_mitigation text NOT NULL DEFAULT '',
  flags jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE ic_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own IC reviews"
  ON ic_reviews FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own IC reviews"
  ON ic_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own IC reviews"
  ON ic_reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own IC reviews"
  ON ic_reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_ic_reviews_user_id ON ic_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_ic_reviews_created_at ON ic_reviews(created_at DESC);
