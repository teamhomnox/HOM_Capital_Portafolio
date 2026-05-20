import { ArrowRight } from 'lucide-react';
import { AllocationSummary, formatMoney } from '../../lib/capitalAllocation';

type Props = { summary: AllocationSummary; holdYears: number };

export default function PortfolioOutcomeCompare({ summary, holdYears }: Props) {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <p className="text-[11px] font-semibold text-gray-700">Portfolio Outcome</p>
        <span className="text-[10px] text-gray-400 uppercase tracking-[0.12em]">
          {holdYears}-year horizon
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div>
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1.5">
            Without Homnox
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-[13px] text-gray-500 tabular-nums">
              {formatMoney(summary.totalDeployed)}
            </span>
            <ArrowRight className="w-3 h-3 text-gray-300" strokeWidth={2} />
            <span className="text-xl font-bold tabular-nums text-gray-900">
              {formatMoney(summary.baseExitValue)}
            </span>
          </div>
          <p className="text-[10px] text-gray-400 mt-1 tabular-nums">
            {summary.baseBlendedIrr.toFixed(1)}% blended IRR
          </p>
        </div>

        <div>
          <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-[0.12em] mb-1.5">
            With Homnox
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-[13px] text-gray-500 tabular-nums">
              {formatMoney(summary.totalDeployed)}
            </span>
            <ArrowRight className="w-3 h-3 text-emerald-500" strokeWidth={2} />
            <span className="text-xl font-bold tabular-nums text-emerald-700">
              {formatMoney(summary.homnoxExitValue)}
            </span>
          </div>
          <p className="text-[10px] text-emerald-600/80 mt-1 tabular-nums">
            {summary.blendedIrr.toFixed(1)}% blended IRR
          </p>
        </div>

        <div className="md:border-l md:border-gray-100 md:pl-6">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1.5">
            Additional Value Created
          </p>
          <p className="text-2xl font-bold tabular-nums text-emerald-600">
            +{formatMoney(summary.additionalExitValue)}
          </p>
          <p className="text-[10px] text-gray-400 mt-1 tabular-nums">
            exit value delta over horizon
          </p>
        </div>
      </div>
    </div>
  );
}
