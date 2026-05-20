import { GaugeCircle } from 'lucide-react';
import { AllocationSummary, formatMoney } from '../../lib/capitalAllocation';

type Props = {
  summary: AllocationSummary;
  holdYears: number;
};

function Track({
  label,
  cycles,
  capital,
  accent,
}: {
  label: string;
  cycles: number;
  capital: number;
  accent: 'neutral' | 'homnox';
}) {
  const totalCycles = Math.max(1, Math.ceil(cycles));
  const cycleWidthPct = (cycles / 5) * 100;
  const fillColor = accent === 'homnox' ? 'bg-emerald-400' : 'bg-gray-300';
  const textColor = accent === 'homnox' ? 'text-emerald-600' : 'text-gray-500';
  const perCycle = capital / Math.max(cycles, 0.5);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className={`text-[11px] font-semibold ${textColor}`}>{label}</p>
        <span className="text-[10px] text-gray-400 tabular-nums">
          {cycles.toFixed(2)}× cycles · {formatMoney(perCycle)} redeployed / cycle
        </span>
      </div>
      <div className="relative h-8 bg-gray-50 rounded-lg overflow-hidden border border-gray-100">
        {Array.from({ length: totalCycles }).map((_, i) => {
          const left = (i / cycles) * cycleWidthPct;
          return (
            <div
              key={i}
              className="absolute top-0 bottom-0 w-px bg-white/70"
              style={{ left: `${left}%` }}
            />
          );
        })}
        <div
          className={`h-full ${fillColor} relative`}
          style={{ width: `${Math.min(100, cycleWidthPct)}%` }}
        >
          <div className="absolute inset-0 opacity-30" style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)',
          }} />
        </div>
      </div>
    </div>
  );
}

export default function CapitalVelocityPortfolio({ summary, holdYears }: Props) {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <GaugeCircle className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <div>
            <p className="text-[11px] font-semibold text-gray-700">Capital Velocity · Portfolio Level</p>
            <p className="text-[10px] text-gray-400 mt-0.5">
              Comparing deployment cycles over {holdYears} years
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-gray-400 uppercase tracking-[0.12em]">Velocity Gain</p>
          <p className="text-sm font-bold text-emerald-600 tabular-nums">
            +{summary.additionalCycles.toFixed(2)}× cycles
          </p>
        </div>
      </div>
      <div className="space-y-4">
        <Track
          label="Traditional capital deployment"
          cycles={summary.baseCapitalCycles}
          capital={summary.totalDeployed}
          accent="neutral"
        />
        <Track
          label="Homnox-enhanced deployment"
          cycles={summary.capitalCycles}
          capital={summary.totalDeployed}
          accent="homnox"
        />
      </div>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t border-gray-50">
        <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl px-4 py-3">
          <p className="text-[10px] text-emerald-700/80 uppercase tracking-[0.12em] mb-1 font-semibold">
            Total value created from speed
          </p>
          <p className="text-xl font-bold tabular-nums text-emerald-700 leading-none">
            +{formatMoney(summary.valueFromSpeed)}
          </p>
          <p className="text-[10px] text-emerald-600/70 mt-1 tabular-nums">
            from {summary.additionalCycles.toFixed(2)}× extra cycles
          </p>
        </div>
        <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl px-4 py-3">
          <p className="text-[10px] text-emerald-700/80 uppercase tracking-[0.12em] mb-1 font-semibold">
            Interest saved
          </p>
          <p className="text-xl font-bold tabular-nums text-emerald-700 leading-none">
            +{formatMoney(summary.interestSaved)}
          </p>
          <p className="text-[10px] text-emerald-600/70 mt-1 tabular-nums">
            across {holdYears}-year debt stack
          </p>
        </div>
        <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl px-4 py-3">
          <p className="text-[10px] text-emerald-700/80 uppercase tracking-[0.12em] mb-1 font-semibold">
            Additional redeployment cycles
          </p>
          <p className="text-xl font-bold tabular-nums text-emerald-700 leading-none">
            +{summary.additionalCycles.toFixed(2)}×
          </p>
          <p className="text-[10px] text-emerald-600/70 mt-1 tabular-nums">
            cycle time saved {summary.stabilizationSavedMonths.toFixed(1)} mo
          </p>
        </div>
      </div>
    </div>
  );
}
