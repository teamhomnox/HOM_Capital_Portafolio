import { useState } from 'react';
import { Gavel, Download, Shuffle, Check } from 'lucide-react';
import {
  AllocationRow,
  AllocationSummary,
  CapitalInputs,
  formatMoney,
} from '../../lib/capitalAllocation';
import { supabase } from '../../lib/supabase';

type Props = {
  inputs: CapitalInputs;
  rows: AllocationRow[];
  summary: AllocationSummary;
  onSimulateAlternative: () => void;
};

function topGroup<T extends string>(
  rows: AllocationRow[],
  key: (r: AllocationRow) => T
): { label: T; pct: number } | null {
  if (!rows.length) return null;
  const total = rows.reduce((a, r) => a + r.capital, 0) || 1;
  const map = new Map<T, number>();
  rows.forEach((r) => {
    const k = key(r);
    map.set(k, (map.get(k) || 0) + r.capital);
  });
  const entries = [...map.entries()].sort((a, b) => b[1] - a[1]);
  const [label, cap] = entries[0];
  return { label, pct: (cap / total) * 100 };
}

export default function DecisionOutput({ inputs, rows, summary, onSimulateAlternative }: Props) {
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'anon'>('idle');

  const topRegion = topGroup(rows, (r) => r.asset.region);
  const topType = topGroup(rows, (r) => r.asset.type);
  const officeExposure =
    (rows.filter((r) => r.asset.type === 'Office').reduce((a, r) => a + r.capital, 0) /
      Math.max(summary.totalDeployed, 1)) *
    100;

  const recommendations: string[] = [
    `Deploy ${formatMoney(summary.totalDeployed)} across ${rows.length} assets`,
    topRegion && topType
      ? `Prioritize ${topRegion.label} ${topType.label.toLowerCase()} (${Math.round(topRegion.pct)}% weight)`
      : 'Concentrate in highest-scoring regions and types',
    `Limit Office exposure to ${Math.max(15, Math.round(officeExposure))}%`,
    `Target ${(summary.blendedIrr - 0.8).toFixed(1)}–${(summary.blendedIrr + 0.8).toFixed(1)}% blended IRR`,
    `Achieve ${summary.capitalCycles.toFixed(2)}× capital recycling over ${inputs.holdPeriodYears} years`,
  ];

  const persist = async () => {
    setSaveState('saving');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSaveState('anon');
      setTimeout(() => setSaveState('idle'), 2200);
      return;
    }
    const payloadRows = rows.map((r) => ({
      id: r.asset.id,
      name: r.asset.name,
      location: r.asset.location,
      region: r.asset.region,
      type: r.asset.type,
      capital: r.capital,
      weightPct: r.weightPct,
      expectedIrr: r.expectedIrr,
      expectedLoss: r.expectedLoss,
      riskScore: r.riskScore,
      stabilizationMonths: r.stabilizationMonths,
    }));
    const { error } = await supabase.from('capital_allocation_strategies').insert({
      user_id: user.id,
      name: `Strategy ${new Date().toISOString().slice(0, 16)}`,
      total_capital: inputs.totalCapital,
      target_irr: inputs.targetIRR,
      risk_tolerance: inputs.riskTolerance,
      hold_period: inputs.holdPeriodYears,
      geographies: inputs.geographies,
      asset_types: inputs.assetTypes,
      max_exposure_pct: inputs.maxExposurePct,
      liquidity_preference: inputs.liquidity,
      allocations: payloadRows,
      summary,
    });
    if (error) {
      setSaveState('idle');
      return;
    }
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 2200);
  };

  return (
    <div className="bg-gray-950 rounded-2xl p-8 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          background:
            'radial-gradient(circle at 90% 10%, rgba(16,185,129,0.2), transparent 55%), radial-gradient(circle at 10% 100%, rgba(16,185,129,0.12), transparent 55%)',
        }}
      />
      <div className="relative">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <Gavel className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-[0.18em]">
                Decision Output
              </p>
              <p className="text-base font-bold text-white tracking-tight">
                Recommended Capital Strategy
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onSimulateAlternative}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-800 text-gray-300 text-[11px] font-semibold hover:bg-gray-900 transition-colors"
            >
              <Shuffle className="w-3 h-3" strokeWidth={2} />
              Simulate Alternative Scenario
            </button>
            <button
              onClick={persist}
              disabled={saveState === 'saving'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 text-gray-950 text-[11px] font-bold hover:bg-emerald-400 transition-colors disabled:opacity-60"
            >
              {saveState === 'saved' ? (
                <>
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                  Strategy Exported
                </>
              ) : saveState === 'anon' ? (
                <>Sign in to export</>
              ) : saveState === 'saving' ? (
                <>Exporting…</>
              ) : (
                <>
                  <Download className="w-3 h-3" strokeWidth={2} />
                  Export Investment Strategy
                </>
              )}
            </button>
          </div>
        </div>

        <ul className="space-y-2.5 mb-6">
          {recommendations.map((r) => (
            <li key={r} className="flex items-start gap-3">
              <span className="mt-2 w-1 h-1 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-[13px] text-gray-100 leading-[1.55]">{r}</span>
            </li>
          ))}
        </ul>

        <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-5 py-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-[0.16em]">
              Expected Outcome
            </p>
            <span className="text-[10px] text-gray-500 uppercase tracking-[0.12em] tabular-nums">
              {inputs.holdPeriodYears}-year hold
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <p className="text-[10px] text-emerald-300/80 uppercase tracking-[0.12em] mb-1">
                Value Created
              </p>
              <p className="text-2xl font-bold text-white tabular-nums leading-none">
                +{formatMoney(summary.valueFromIrrUplift)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-emerald-300/80 uppercase tracking-[0.12em] mb-1">
                Downside Removed
              </p>
              <p className="text-2xl font-bold text-white tabular-nums leading-none">
                −{formatMoney(summary.downsideRemoved)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-emerald-300/80 uppercase tracking-[0.12em] mb-1">
                Additional Capital Cycles
              </p>
              <p className="text-2xl font-bold text-white tabular-nums leading-none">
                +{summary.additionalCycles.toFixed(2)}×
              </p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-emerald-500/20">
            <p className="text-[13px] text-white font-semibold tabular-nums">
              Result:{' '}
              <span className="text-emerald-400">
                {summary.blendedIrr.toFixed(1)}% blended IRR
              </span>{' '}
              with controlled downside
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-5 border-t border-gray-800">
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-[0.12em] mb-1">Blended IRR</p>
            <p className="text-lg font-bold text-white tabular-nums">
              {summary.blendedIrr.toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-[0.12em] mb-1">Capital Cycles</p>
            <p className="text-lg font-bold text-white tabular-nums">
              {summary.capitalCycles.toFixed(2)}×
            </p>
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-[0.12em] mb-1">
              Expected Loss
            </p>
            <p className="text-lg font-bold text-white tabular-nums">
              {formatMoney(summary.totalExpectedLoss)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-[0.12em] mb-1">
              Homnox IRR Uplift
            </p>
            <p className="text-lg font-bold text-emerald-400 tabular-nums">
              +{summary.irrUpliftPct.toFixed(1)}pp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
