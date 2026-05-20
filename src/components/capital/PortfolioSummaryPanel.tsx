import { ArrowUpRight, Zap, Clock, Repeat } from 'lucide-react';
import { AllocationSummary, formatMoney } from '../../lib/capitalAllocation';

type Props = { summary: AllocationSummary };

function StatCell({
  label,
  primary,
  secondary,
}: {
  label: string;
  primary: string;
  secondary?: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1.5">{label}</p>
      <p className="text-xl font-bold tracking-tight tabular-nums text-gray-900">{primary}</p>
      {secondary && <p className="text-[11px] text-gray-400 mt-0.5 tabular-nums">{secondary}</p>}
    </div>
  );
}

function ImpactRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Zap;
}) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-emerald-500/10 last:border-0">
      <div className="flex items-center gap-2">
        <Icon className="w-3 h-3 text-emerald-400" strokeWidth={2.5} />
        <span className="text-[11px] text-emerald-100/80">{label}</span>
      </div>
      <span className="text-[13px] font-bold tabular-nums text-emerald-300">{value}</span>
    </div>
  );
}

export default function PortfolioSummaryPanel({ summary }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      <div
        className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 p-6"
        style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
      >
        <div className="flex items-center justify-between mb-5">
          <p className="text-[11px] font-semibold text-gray-700">Portfolio Summary</p>
          <span className="text-[10px] text-gray-400 uppercase tracking-[0.12em]">Blended view</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <StatCell label="Total Deployed" primary={formatMoney(summary.totalDeployed)} />
          <StatCell
            label="Blended IRR"
            primary={`${summary.blendedIrr.toFixed(1)}%`}
            secondary={`Base: ${summary.baseBlendedIrr.toFixed(1)}%`}
          />
          <StatCell
            label="Expected Loss"
            primary={formatMoney(summary.totalExpectedLoss)}
            secondary={`Base: ${formatMoney(summary.baseTotalExpectedLoss)}`}
          />
          <StatCell
            label="Avg Stabilization"
            primary={`${summary.avgStabilizationMonths.toFixed(1)} mo`}
            secondary={`Base: ${summary.baseAvgStabilizationMonths.toFixed(1)} mo`}
          />
          <StatCell
            label="Capital Recycling"
            primary={`${summary.capitalCycles.toFixed(2)}×`}
            secondary={`Base: ${summary.baseCapitalCycles.toFixed(2)}×`}
          />
          <StatCell
            label="High-Risk Exposure"
            primary={`${summary.highRiskPctHomnox.toFixed(0)}%`}
            secondary={`Base: ${summary.highRiskPctBase.toFixed(0)}%`}
          />
        </div>
      </div>

      <div className="lg:col-span-2 bg-gray-950 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-30" style={{
          background: 'radial-gradient(circle at 80% 0%, rgba(16,185,129,0.25), transparent 60%)',
        }} />
        <div className="relative">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-[0.18em]">
                Homnox Impact
              </span>
            </div>
            <span className="text-[10px] text-gray-500 uppercase tracking-[0.12em]">vs Traditional</span>
          </div>
          <div className="mb-4">
            <p className="text-[32px] font-bold text-white tracking-tight tabular-nums leading-none">
              +{formatMoney(summary.valueFromIrrUplift)}
            </p>
            <p className="text-[11px] text-emerald-300/90 mt-1 font-semibold tabular-nums">
              value created from IRR uplift · +{summary.irrUpliftPct.toFixed(1)}pp
            </p>
          </div>
          <div className="mb-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2.5">
            <p className="text-[10px] text-emerald-300/80 uppercase tracking-[0.12em] mb-0.5">
              Downside removed
            </p>
            <p className="text-[20px] font-bold text-white tabular-nums leading-none">
              −{formatMoney(summary.downsideRemoved)}
            </p>
            <p className="text-[10px] text-emerald-300/70 mt-1 tabular-nums">
              −{Math.max(0, summary.lossReductionPct).toFixed(0)}% expected loss
            </p>
          </div>
          <div className="space-y-0">
            <ImpactRow
              label="Stabilization compressed"
              value={`−${summary.stabilizationSavedMonths.toFixed(1)} mo`}
              icon={Clock}
            />
            <ImpactRow
              label="Additional capital cycles"
              value={`+${summary.additionalCycles.toFixed(2)}×`}
              icon={Repeat}
            />
            <ImpactRow
              label="Stabilized share of portfolio"
              value={`+${Math.max(
                0,
                summary.stabilizedPctHomnox - summary.stabilizedPctBase
              ).toFixed(0)}pp`}
              icon={ArrowUpRight}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
