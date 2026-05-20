import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gavel,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Flag,
  FileCheck2,
  Save,
  Check,
} from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { supabase } from '../lib/supabase';
import CapitalTriggerEvents from './CapitalTriggerEvents';

type Recommendation = 'Approve' | 'Review' | 'Decline';

const recommendationConfig: Record<Recommendation, { icon: typeof CheckCircle2; color: string; bg: string; border: string; dot: string }> = {
  Approve: {
    icon: CheckCircle2,
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Review: {
    icon: AlertCircle,
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  Decline: {
    icon: XCircle,
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
};

const flags: { name: string; level: 'low' | 'moderate' | 'elevated'; note: string }[] = [
  { name: 'Lease-up risk', level: 'moderate', note: '72% leased, glide path on pace' },
  { name: 'Refinancing risk', level: 'elevated', note: 'Maturity in 18 months, SOFR +275' },
  { name: 'Climate exposure', level: 'low', note: 'Submarket flood 100yr, insurable' },
  { name: 'Execution reliability', level: 'low', note: 'Operator track record 94%' },
  { name: 'Insurance pressure', level: 'moderate', note: 'Renewal premium +22% YoY' },
];

const levelStyles: Record<string, string> = {
  low: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  moderate: 'bg-amber-50 text-amber-700 border-amber-100',
  elevated: 'bg-rose-50 text-rose-700 border-rose-100',
};

function SummaryField({ label, value, accent }: { label: string; value: string; accent?: 'up' | 'down' | 'neutral' }) {
  const Icon = accent === 'up' ? TrendingUp : accent === 'down' ? TrendingDown : null;
  const color =
    accent === 'up' ? 'text-emerald-600' : accent === 'down' ? 'text-rose-600' : 'text-gray-900';
  return (
    <div>
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">{label}</p>
      <p className={`text-[15px] font-bold tracking-tight tabular-nums inline-flex items-center gap-1 ${color}`}>
        {Icon && <Icon className="w-3 h-3" strokeWidth={2.5} />}
        {value}
      </p>
    </div>
  );
}

export default function ICModeOverlay() {
  const { icMode } = useDashboard();
  const [recommendation, setRecommendation] = useState<Recommendation>('Approve');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'anon'>('idle');

  const summary = useMemo(
    () => ({
      confidence: 87,
      baseIRR: 18.4,
      downsideIRR: 9.2,
      expectedLoss: 3.2,
      refinanceRisk: 'Elevated',
      capitalEfficiency: 82,
      keyRisk: 'Near-term refinance exposure against rising SOFR curve',
      keyMitigation: 'Pre-negotiated extension option + escrow reserve of $8.4M',
      asset: '1250 West Loop Tower',
    }),
    []
  );

  const saveReview = async () => {
    setSaveState('saving');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSaveState('anon');
      setTimeout(() => setSaveState('idle'), 2200);
      return;
    }
    const { error } = await supabase.from('ic_reviews').insert({
      user_id: user.id,
      asset_label: summary.asset,
      recommendation,
      confidence_score: summary.confidence,
      base_case_irr: summary.baseIRR,
      downside_irr: summary.downsideIRR,
      expected_loss: summary.expectedLoss,
      refinance_risk: summary.refinanceRisk,
      capital_efficiency: summary.capitalEfficiency,
      key_risk: summary.keyRisk,
      key_mitigation: summary.keyMitigation,
      flags,
      notes: '',
    });
    if (error) {
      setSaveState('idle');
      return;
    }
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 2200);
  };

  if (!icMode) return null;

  const RecIcon = recommendationConfig[recommendation].icon;
  const recConfig = recommendationConfig[recommendation];

  return (
    <AnimatePresence>
      <motion.section
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-5"
      >
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-gray-950 flex items-center justify-center">
              <Gavel className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.18em]">
                Investment Committee Mode
              </p>
              <p className="text-sm font-bold text-gray-900 tracking-tight">
                {summary.asset} &middot; Decision Brief
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-gray-200 p-0.5 bg-white">
              {(['Approve', 'Review', 'Decline'] as Recommendation[]).map((r) => {
                const active = r === recommendation;
                const cfg = recommendationConfig[r];
                return (
                  <button
                    key={r}
                    onClick={() => setRecommendation(r)}
                    className={`px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full transition-colors ${
                      active ? `${cfg.bg} ${cfg.color}` : 'text-gray-400 hover:text-gray-700'
                    }`}
                  >
                    {r}
                  </button>
                );
              })}
            </div>
            <button
              onClick={saveReview}
              disabled={saveState === 'saving'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-950 text-white text-[10px] font-semibold tracking-[0.12em] uppercase hover:bg-gray-800 transition-colors disabled:opacity-60"
            >
              {saveState === 'saved' ? (
                <>
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                  Recorded
                </>
              ) : saveState === 'anon' ? (
                <>Sign in to record</>
              ) : saveState === 'saving' ? (
                <>Recording…</>
              ) : (
                <>
                  <Save className="w-3 h-3" strokeWidth={2} />
                  Record Decision
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div
            className={`lg:col-span-2 rounded-2xl border p-6 ${recConfig.bg} ${recConfig.border}`}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.15em]">
                Recommendation
              </span>
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${recConfig.dot}`} />
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                  IC-grade
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 mb-5">
              <RecIcon className={`w-7 h-7 ${recConfig.color}`} strokeWidth={2} />
              <p className={`text-3xl font-bold tracking-tight ${recConfig.color}`}>
                {recommendation}
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">
                  Confidence Score
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-lg font-bold tabular-nums text-gray-900">{summary.confidence}</p>
                  <span className="text-[11px] text-gray-400">/ 100</span>
                </div>
                <div className="mt-1.5 h-1 bg-white/70 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${recConfig.dot}`}
                    style={{ width: `${summary.confidence}%` }}
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-white/50">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">
                  Capital Efficiency
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-lg font-bold tabular-nums text-gray-900">
                    {summary.capitalEfficiency}
                  </p>
                  <span className="text-[11px] text-gray-400">/ 100</span>
                </div>
              </div>
            </div>
          </div>

          <div
            className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
          >
            <div className="flex items-center gap-2 mb-5">
              <FileCheck2 className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
              <p className="text-[11px] font-semibold text-gray-700">IC Summary</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              <SummaryField label="Base Case IRR" value={`${summary.baseIRR.toFixed(1)}%`} accent="up" />
              <SummaryField label="Downside IRR" value={`${summary.downsideIRR.toFixed(1)}%`} accent="down" />
              <SummaryField label="Expected Loss" value={`${summary.expectedLoss.toFixed(1)}%`} />
              <SummaryField label="Refinance Risk" value={summary.refinanceRisk} />
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5 pt-5 border-t border-gray-50">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1.5">
                  Key Risk
                </p>
                <p className="text-[12px] text-gray-700 leading-[1.5]">{summary.keyRisk}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1.5">
                  Key Mitigation
                </p>
                <p className="text-[12px] text-gray-700 leading-[1.5]">
                  <ShieldCheck className="w-3 h-3 inline text-emerald-600 mr-1 -mt-0.5" strokeWidth={2.5} />
                  {summary.keyMitigation}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          className="bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Flag className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
            <p className="text-[11px] font-semibold text-gray-700">Key Investment Flags</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {flags.map((f) => (
              <div
                key={f.name}
                className={`rounded-xl border p-3.5 ${levelStyles[f.level]}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-[11px] font-semibold tracking-tight">{f.name}</p>
                  <span className="text-[9px] font-bold uppercase tracking-[0.14em] opacity-70">
                    {f.level}
                  </span>
                </div>
                <p className="text-[10px] opacity-80 leading-[1.5]">{f.note}</p>
              </div>
            ))}
          </div>
        </div>

        <CapitalTriggerEvents />

        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
      </motion.section>
    </AnimatePresence>
  );
}
