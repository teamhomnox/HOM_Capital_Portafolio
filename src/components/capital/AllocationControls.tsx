import { Sliders, DollarSign, Target, Shield, Clock, Globe, Building2, PieChart, Droplets } from 'lucide-react';
import { CapitalInputs, RiskTolerance } from '../../lib/capitalAllocation';
import { Region, CapAssetType, LiquidityTier } from '../../data/capitalUniverse';

type Props = {
  inputs: CapitalInputs;
  onChange: (patch: Partial<CapitalInputs>) => void;
};

const regions: Region[] = ['US', 'UAE', 'Europe', 'Global'];
const assetTypes: CapAssetType[] = ['Office', 'Residential', 'Mixed-Use', 'Industrial'];
const tolerances: RiskTolerance[] = ['Low', 'Balanced', 'Aggressive'];
const liquidity: LiquidityTier[] = ['Core', 'Core+', 'Value-add', 'Opportunistic'];

function FieldLabel({ icon: Icon, children }: { icon: typeof Sliders; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 mb-2">
      <Icon className="w-3 h-3 text-gray-400" strokeWidth={2} />
      <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
        {children}
      </span>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-md text-[10px] font-semibold tracking-tight transition-colors border ${
        active
          ? 'bg-gray-950 text-white border-gray-950'
          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
      }`}
    >
      {children}
    </button>
  );
}

export default function AllocationControls({ inputs, onChange }: Props) {
  const toggleArray = <T,>(arr: T[], value: T): T[] =>
    arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center gap-2 mb-5">
        <Sliders className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
        <p className="text-[11px] font-semibold text-gray-700">Capital Strategy Controls</p>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-[10px] text-gray-400 uppercase tracking-[0.12em]">Live Simulation</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <FieldLabel icon={DollarSign}>Total Capital</FieldLabel>
          <div className="flex items-center gap-1 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
            <span className="text-gray-400 text-[13px]">$</span>
            <input
              type="number"
              min={50}
              max={5000}
              step={10}
              value={inputs.totalCapital / 1_000_000}
              onChange={(e) =>
                onChange({ totalCapital: Math.max(1, Number(e.target.value)) * 1_000_000 })
              }
              className="flex-1 bg-transparent text-sm font-bold tabular-nums text-gray-900 outline-none w-full"
            />
            <span className="text-[10px] text-gray-400 font-semibold">M</span>
          </div>
        </div>

        <div>
          <FieldLabel icon={Target}>Target IRR</FieldLabel>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-sm font-bold tabular-nums text-gray-900">
              {inputs.targetIRR.toFixed(1)}%
            </span>
            <span className="text-[10px] text-gray-400">8–25%</span>
          </div>
          <input
            type="range"
            min={8}
            max={25}
            step={0.5}
            value={inputs.targetIRR}
            onChange={(e) => onChange({ targetIRR: Number(e.target.value) })}
            className="w-full accent-emerald-500"
          />
        </div>

        <div>
          <FieldLabel icon={Clock}>Hold Period</FieldLabel>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-sm font-bold tabular-nums text-gray-900">
              {inputs.holdPeriodYears} yrs
            </span>
            <span className="text-[10px] text-gray-400">3–10 yrs</span>
          </div>
          <input
            type="range"
            min={3}
            max={10}
            step={1}
            value={inputs.holdPeriodYears}
            onChange={(e) => onChange({ holdPeriodYears: Number(e.target.value) })}
            className="w-full accent-emerald-500"
          />
        </div>

        <div>
          <FieldLabel icon={PieChart}>Max Exposure / Asset</FieldLabel>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-sm font-bold tabular-nums text-gray-900">
              {inputs.maxExposurePct}%
            </span>
            <span className="text-[10px] text-gray-400">5–40%</span>
          </div>
          <input
            type="range"
            min={5}
            max={40}
            step={1}
            value={inputs.maxExposurePct}
            onChange={(e) => onChange({ maxExposurePct: Number(e.target.value) })}
            className="w-full accent-emerald-500"
          />
        </div>

        <div>
          <FieldLabel icon={Shield}>Risk Tolerance</FieldLabel>
          <div className="flex gap-1.5 flex-wrap">
            {tolerances.map((t) => (
              <Chip
                key={t}
                active={inputs.riskTolerance === t}
                onClick={() => onChange({ riskTolerance: t })}
              >
                {t}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel icon={Globe}>Geography</FieldLabel>
          <div className="flex gap-1.5 flex-wrap">
            {regions.map((g) => (
              <Chip
                key={g}
                active={inputs.geographies.includes(g)}
                onClick={() => onChange({ geographies: toggleArray(inputs.geographies, g) })}
              >
                {g}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel icon={Building2}>Asset Types</FieldLabel>
          <div className="flex gap-1.5 flex-wrap">
            {assetTypes.map((a) => (
              <Chip
                key={a}
                active={inputs.assetTypes.includes(a)}
                onClick={() => onChange({ assetTypes: toggleArray(inputs.assetTypes, a) })}
              >
                {a}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel icon={Droplets}>Liquidity Preference</FieldLabel>
          <div className="flex gap-1.5 flex-wrap">
            {liquidity.map((l) => (
              <Chip
                key={l}
                active={inputs.liquidity === l}
                onClick={() => onChange({ liquidity: l })}
              >
                {l}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
