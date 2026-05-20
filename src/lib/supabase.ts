import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type PortfolioSimulation = {
  id: string;
  user_id: string | null;
  name: string;
  total_capital: number;
  target_risk: number;
  concentration_limit: number;
  allocations: { asset_id: string; weight: number }[];
  metrics: Record<string, number>;
  created_at: string;
};
