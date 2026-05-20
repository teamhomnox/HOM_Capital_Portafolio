import { useMemo, useState } from 'react';
import { Layers, Sparkles } from 'lucide-react';
import AllocationControls from '../components/capital/AllocationControls';
import AllocationTable from '../components/capital/AllocationTable';
import PortfolioSummaryPanel from '../components/capital/PortfolioSummaryPanel';
import PortfolioOutcomeCompare from '../components/capital/PortfolioOutcomeCompare';
import CapitalVelocityPortfolio from '../components/capital/CapitalVelocityPortfolio';
import RiskDistribution from '../components/capital/RiskDistribution';
import LiveCapitalEvents from '../components/capital/LiveCapitalEvents';
import CapitalControlLayer from '../components/capital/CapitalControlLayer';
import DecisionOutput from '../components/capital/DecisionOutput';
import {
  buildAllocations,
  buildSummary,
  CapitalInputs,
  RiskTolerance,
} from '../lib/capitalAllocation';
import { Region, CapAssetType, LiquidityTier } from '../data/capitalUniverse';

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

const alternativePresets: Partial<CapitalInputs>[] = [
  { riskTolerance: 'Aggressive', targetIRR: 21, liquidity: 'Value-add', maxExposurePct: 28 },
  { riskTolerance: 'Low', targetIRR: 13, liquidity: 'Core', maxExposurePct: 18 },
  { geographies: ['UAE', 'Global'], targetIRR: 19, riskTolerance: 'Balanced' },
  { assetTypes: ['Residential', 'Industrial'], maxExposurePct: 20, riskTolerance: 'Balanced' },
];

export default function CapitalAllocationView() {
  const [inputs, setInputs] = useState<CapitalInputs>(defaultInputs);
  const [altIdx, setAltIdx] = useState(0);

  const rows = useMemo(() => buildAllocations(inputs), [inputs]);
  const summary = useMemo(() => buildSummary(inputs, rows), [inputs, rows]);

  const patch = (p: Partial<CapitalInputs>) => setInputs((prev) => ({ ...prev, ...p }));

  const simulateAlternative = () => {
    const preset = alternativePresets[altIdx % alternativePresets.length];
    setInputs((prev) => ({ ...prev, ...preset }));
    setAltIdx((i) => i + 1);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gray-950 flex items-center justify-center">
            <Layers className="w-4 h-4 text-emerald-400" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.18em]">
              Capital Allocation Engine
            </p>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Institutional Capital Deployment &middot; Simulation
            </h2>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1.5">
          <Sparkles className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
          <span className="text-[10px] font-semibold text-emerald-800 tracking-[0.12em] uppercase">
            Homnox Intelligence Layer
          </span>
        </div>
      </div>

      <AllocationControls inputs={inputs} onChange={patch} />

      <AllocationTable rows={rows} />

      <PortfolioSummaryPanel summary={summary} />

      <PortfolioOutcomeCompare summary={summary} holdYears={inputs.holdPeriodYears} />

      <p className="text-[11px] text-gray-400 leading-[1.6] max-w-3xl">
        <span className="text-gray-500 font-semibold">Traditional model:</span> capital monitored periodically.{' '}
        <span className="text-gray-700 font-semibold">Homnox model:</span> capital dynamically adjusted based on verified real-world signals.
      </p>

      <CapitalVelocityPortfolio summary={summary} holdYears={inputs.holdPeriodYears} />

      <RiskDistribution rows={rows} summary={summary} />

      <CapitalControlLayer />

      <LiveCapitalEvents rows={rows} />

      <DecisionOutput
        inputs={inputs}
        rows={rows}
        summary={summary}
        onSimulateAlternative={simulateAlternative}
      />
    </div>
  );
}
