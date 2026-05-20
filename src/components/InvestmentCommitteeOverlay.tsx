import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gavel,
  CheckCircle2,
  ShieldCheck,
  FileText,
  X,
  Check,
  AlertCircle,
  XCircle,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Repeat,
} from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { supabase } from '../lib/supabase';
import {
  buildAllocations,
  buildSummary,
  CapitalInputs,
  formatMoney,
} from '../lib/capitalAllocation';

const defaultInputs: CapitalInputs = {
  totalCapital: 500_000_000,
  targetIRR: 17,
  riskTolerance: 'Balanced',
  holdPeriodYears: 5,
  geographies: ['US', 'UAE', 'Europe', 'Global'],
  assetTypes: ['Office', 'Residential', 'Mixed-Use', 'Industrial'],
  maxExposurePct: 22,
  liquidity: 'Core+',
};

type Decision = 'Approve' | 'Review' | 'Decline';

function Metric({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3.5">
      <p className="text-[9.5px] font-semibold text-gray-400 uppercase tracking-[0.14em]">
        {label}
      </p>
      <p className="text-[22px] font-bold text-white tracking-tight tabular-nums leading-none mt-1.5">
        {value}
      </p>
      {sub && (
        <p className="text-[10px] text-gray-500 mt-1 tabular-nums">{sub}</p>
      )}
    </div>
  );
}

function EdgeItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof ArrowUpRight;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-2">
        <Icon className="w-3 h-3 text-emerald-400" strokeWidth={2.5} />
        <span className="text-[11.5px] text-gray-300">{label}</span>
      </div>
      <span className="text-[12px] font-bold text-emerald-400 tabular-nums">
        {value}
      </span>
    </div>
  );
}

function RiskRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'safe' | 'moderate' | 'risky';
}) {
  const dot =
    tone === 'safe'
      ? 'bg-emerald-400'
      : tone === 'moderate'
      ? 'bg-amber-400'
      : 'bg-rose-400';
  const color =
    tone === 'safe'
      ? 'text-emerald-300'
      : tone === 'moderate'
      ? 'text-amber-300'
      : 'text-rose-300';
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-[11.5px] text-gray-400">{label}</span>
      <span className={`inline-flex items-center gap-2 text-[12px] font-semibold tabular-nums ${color}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
        {value}
      </span>
    </div>
  );
}

export default function InvestmentCommitteeOverlay() {
  const { icMode, setIcMode } = useDashboard();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'anon'>('idle');

  const rows = useMemo(() => buildAllocations(defaultInputs), []);
  const summary = useMemo(() => buildSummary(defaultInputs, rows), [rows]);

  const highRiskExposurePct = summary.highRiskPctHomnox;
  const resilienceScore = Math.max(
    60,
    Math.min(
      98,
      Math.round(
        92 - highRiskExposurePct * 0.45 - Math.max(0, summary.totalExpectedLoss / 1_000_000) * 0.05
      )
    )
  );
  const refinanceRiskScore = Math.max(
    2,
    Math.min(
      60,
      Math.round(summary.weightedDebtRatio * 0.12 + (highRiskExposurePct * 0.2))
    )
  );
  const riskLevel: 'LOW' | 'MODERATE' | 'HIGH' =
    highRiskExposurePct > 20 ? 'HIGH' : highRiskExposurePct > 8 ? 'MODERATE' : 'LOW';
  const riskTone: 'safe' | 'moderate' | 'risky' =
    riskLevel === 'LOW' ? 'safe' : riskLevel === 'MODERATE' ? 'moderate' : 'risky';

  const topAssetType = useMemo(() => {
    const totals: Record<string, number> = {};
    rows.forEach((r) => {
      totals[r.asset.type] = (totals[r.asset.type] || 0) + r.capital;
    });
    const best = Object.entries(totals).sort((a, b) => b[1] - a[1])[0];
    if (!best) return { type: 'Industrial', pct: 50 };
    return { type: best[0], pct: (best[1] / summary.totalDeployed) * 100 };
  }, [rows, summary.totalDeployed]);

  const officePct = useMemo(() => {
    const office = rows
      .filter((r) => r.asset.type === 'Office')
      .reduce((a, r) => a + r.capital, 0);
    return (office / Math.max(summary.totalDeployed, 1)) * 100;
  }, [rows, summary.totalDeployed]);

  useEffect(() => {
    if (icMode) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [icMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && icMode) setIcMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [icMode, setIcMode]);

  const recordDecision = async (d: Decision) => {
    setDecision(d);
    setSaveState('saving');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSaveState('anon');
      setTimeout(() => setSaveState('idle'), 2200);
      return;
    }
    const { error } = await supabase.from('ic_reviews').insert({
      user_id: user.id,
      asset_label: 'Portfolio · Homnox Scenario',
      recommendation: d,
      confidence_score: resilienceScore,
      base_case_irr: summary.blendedIrr,
      downside_irr: summary.baseBlendedIrr,
      expected_loss: summary.totalExpectedLoss,
      refinance_risk: String(refinanceRiskScore),
      capital_efficiency: Math.round(summary.capitalCycles * 20),
      key_risk: `High-risk exposure ${highRiskExposurePct.toFixed(0)}%`,
      key_mitigation: `Dynamic reallocation + verified milestones · +${formatMoney(
        summary.valueFromIrrUplift
      )} value created`,
      flags: [
        { name: 'IRR Uplift', level: 'low', note: `+${summary.irrUpliftPct.toFixed(1)}pp` },
        { name: 'Loss Reduction', level: 'low', note: `-${Math.max(0, summary.lossReductionPct).toFixed(0)}%` },
        { name: 'Refinance Risk', level: refinanceRiskScore < 10 ? 'low' : 'moderate', note: `${refinanceRiskScore}/100` },
      ],
      notes: '',
    });
    if (error) {
      setSaveState('idle');
      return;
    }
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 2400);
  };

  return (
    <AnimatePresence>
      {icMode && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setIcMode(false)}
          />
          <motion.aside
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full md:w-[620px] lg:w-[680px] xl:w-[720px] bg-[#0a0c10] border-l border-white/10 shadow-2xl overflow-y-auto"
            style={{ fontFeatureSettings: '"tnum"' }}
          >
            <div className="px-7 py-6 border-b border-white/10 sticky top-0 bg-[#0a0c10]/95 backdrop-blur-sm z-10">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                    <Gavel className="w-4 h-4 text-emerald-400" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-[9.5px] font-semibold text-gray-500 uppercase tracking-[0.2em]">
                      Investment Committee View
                    </p>
                    <h2 className="text-[17px] font-bold text-white tracking-tight mt-0.5">
                      Capital Decision Summary
                    </h2>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Homnox Scenario · Portfolio-level review
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIcMode(false)}
                  className="w-8 h-8 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 flex items-center justify-center transition-colors"
                  aria-label="Close Investment Committee view"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-300 tracking-[0.16em] uppercase">
                  Ready for Decision
                </span>
              </div>
            </div>

            <div className="px-7 py-6 space-y-7">
              <section>
                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em] mb-3">
                  Core Decision Metrics
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Metric
                    label="Total Capital Deployed"
                    value={formatMoney(summary.totalDeployed)}
                    sub={`${rows.length} assets · ${defaultInputs.holdPeriodYears}-year hold`}
                  />
                  <Metric
                    label="Blended IRR"
                    value={`${summary.blendedIrr.toFixed(1)}%`}
                    sub={`vs ${summary.baseBlendedIrr.toFixed(1)}% traditional`}
                  />
                  <Metric
                    label="Expected Loss"
                    value={formatMoney(summary.totalExpectedLoss)}
                    sub={`−${formatMoney(summary.downsideRemoved)} downside removed`}
                  />
                  <Metric
                    label="Avg Stabilization"
                    value={`${summary.avgStabilizationMonths.toFixed(1)} mo`}
                    sub={`−${summary.stabilizationSavedMonths.toFixed(1)} mo vs baseline`}
                  />
                </div>
              </section>

              <section>
                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em] mb-3">
                  Homnox Edge · Delta vs Traditional
                </p>
                <div className="bg-white/[0.02] border border-white/10 rounded-xl px-4 py-2">
                  <EdgeItem icon={ArrowUpRight} label="IRR Uplift" value={`+${summary.irrUpliftPct.toFixed(1)}pp`} />
                  <EdgeItem icon={ArrowDownRight} label="Loss Reduction" value={`−${Math.max(0, summary.lossReductionPct).toFixed(0)}%`} />
                  <EdgeItem icon={Clock} label="Time Saved" value={`−${summary.stabilizationSavedMonths.toFixed(1)} mo`} />
                  <EdgeItem icon={Repeat} label="Extra Cycles" value={`+${summary.additionalCycles.toFixed(2)}×`} />
                </div>
              </section>

              <section>
                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em] mb-3">
                  Risk Summary
                </p>
                <div className="bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3">
                  <RiskRow label="Risk Level" value={riskLevel} tone={riskTone} />
                  <RiskRow
                    label="High-Risk Exposure"
                    value={`${highRiskExposurePct.toFixed(0)}%`}
                    tone={highRiskExposurePct > 20 ? 'risky' : highRiskExposurePct > 8 ? 'moderate' : 'safe'}
                  />
                  <RiskRow label="Resilience Score" value={`${resilienceScore} / 100`} tone="safe" />
                  <RiskRow
                    label="Refinance Risk Score"
                    value={`${refinanceRiskScore} / 100`}
                    tone={refinanceRiskScore < 10 ? 'safe' : refinanceRiskScore < 25 ? 'moderate' : 'risky'}
                  />
                </div>
              </section>

              <section>
                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em] mb-3">
                  Recommended Strategy
                </p>
                <ul className="space-y-2.5">
                  {[
                    `Deploy ${formatMoney(summary.totalDeployed)} across ${rows.length} assets`,
                    `Prioritize ${topAssetType.type} (${topAssetType.pct.toFixed(0)}% allocation)`,
                    `Limit Office exposure to ${Math.max(15, Math.round(officePct)).toFixed(0)}%`,
                    `Target ${Math.max(0, summary.blendedIrr - 0.8).toFixed(1)}–${(summary.blendedIrr + 0.8).toFixed(1)}% blended IRR`,
                    `Achieve ${summary.capitalCycles.toFixed(2)}× capital recycling`,
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-emerald-400 shrink-0" />
                      <span className="text-[12.5px] text-gray-200 leading-[1.55]">{line}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent px-5 py-5">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2.5} />
                  <p className="text-[10px] font-semibold text-emerald-300 uppercase tracking-[0.18em]">
                    Decision Output
                  </p>
                </div>
                <p className="text-[26px] font-bold text-white tracking-tight leading-none">
                  Recommendation: <span className="text-emerald-400">APPROVE</span>
                </p>
                <p className="text-[12px] text-gray-300 mt-2.5 leading-[1.55]">
                  Meets return targets with reduced downside and accelerated capital velocity.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-emerald-500/20">
                  <div>
                    <p className="text-[9.5px] font-semibold text-emerald-300/80 uppercase tracking-[0.12em]">
                      Value Created
                    </p>
                    <p className="text-[14px] font-bold text-white tabular-nums mt-1">
                      +{formatMoney(summary.valueFromIrrUplift)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] font-semibold text-emerald-300/80 uppercase tracking-[0.12em]">
                      Downside Removed
                    </p>
                    <p className="text-[14px] font-bold text-white tabular-nums mt-1">
                      −{formatMoney(summary.downsideRemoved)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] font-semibold text-emerald-300/80 uppercase tracking-[0.12em]">
                      Extra Cycles
                    </p>
                    <p className="text-[14px] font-bold text-white tabular-nums mt-1">
                      +{summary.additionalCycles.toFixed(2)}×
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-2.5">
                <button
                  onClick={() => recordDecision('Approve')}
                  disabled={saveState === 'saving'}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-[13px] tracking-[0.08em] uppercase transition-colors disabled:opacity-60 shadow-[0_8px_24px_-8px_rgba(16,185,129,0.6)]"
                >
                  {saveState === 'saved' && decision === 'Approve' ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={2.5} />
                      Approval Recorded
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                      Approve Investment
                    </>
                  )}
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => recordDecision('Review')}
                    disabled={saveState === 'saving'}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 font-semibold text-[11.5px] tracking-[0.08em] uppercase transition-colors disabled:opacity-60"
                  >
                    <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
                    Request More Info
                  </button>
                  <button
                    onClick={() => recordDecision('Decline')}
                    disabled={saveState === 'saving'}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 font-semibold text-[11.5px] tracking-[0.08em] uppercase transition-colors disabled:opacity-60"
                  >
                    <XCircle className="w-3.5 h-3.5" strokeWidth={2} />
                    Reject
                  </button>
                </div>
                <button
                  onClick={() => window.print()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-gray-400 hover:text-white text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" strokeWidth={2} />
                  Export IC Memo (PDF)
                </button>
                {saveState === 'anon' && (
                  <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <Info className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" strokeWidth={2} />
                    <p className="text-[11px] text-amber-200">
                      Sign in to persist this IC decision to the committee ledger.
                    </p>
                  </div>
                )}
                {saveState === 'saved' && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                    <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2.5} />
                    <p className="text-[11px] text-emerald-200">
                      Decision recorded to committee ledger.
                    </p>
                  </div>
                )}
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
