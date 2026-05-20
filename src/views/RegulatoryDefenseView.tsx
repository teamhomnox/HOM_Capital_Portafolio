import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Scale,
  Coins,
  Gauge,
  ShieldCheck,
  Landmark,
  TrendingDown,
  Filter,
  ArrowDownRight,
  ArrowUpRight,
  CircleDot,
  Waves,
  Globe,
  FileText,
  DollarSign,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

type Severity = 'info' | 'warning' | 'critical';
type HoldPeriod = '5y' | '7y' | '10y';

type RegEvent = {
  id: string;
  title: string;
  source: string;
  jurisdiction: string;
  asset_label: string;
  asset_type: string;
  severity: Severity;
  financial_consequence: string;
  created_at: string;
};

const sourceLabels: Record<string, string> = {
  compliance: 'Compliance Model',
  carbon_model: 'Carbon Model',
  scenario: 'Scenario Engine',
  telemetry: 'Live Telemetry',
  underwriting: 'Underwriting Model',
};

const seedEvents: RegEvent[] = [
  {
    id: 're-01',
    title: 'Embodied carbon threshold reduced below modeled penalty range',
    source: 'carbon_model',
    jurisdiction: 'NYC',
    asset_label: '1250 West Loop Tower',
    asset_type: 'office',
    severity: 'info',
    financial_consequence: '+$1.8M annual NOI protected',
    created_at: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
  },
  {
    id: 're-02',
    title: 'Compliance confidence improved after material update',
    source: 'compliance',
    jurisdiction: 'California',
    asset_label: 'Sunbelt Industrial I',
    asset_type: 'industrial',
    severity: 'info',
    financial_consequence: 'Confidence score raised to 94',
    created_at: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
  },
  {
    id: 're-03',
    title: 'Brown asset discount risk reduced',
    source: 'underwriting',
    jurisdiction: 'EU',
    asset_label: 'Canal Logistics Park',
    asset_type: 'logistics',
    severity: 'info',
    financial_consequence: 'Exit discount risk reduced by 180 bps',
    created_at: new Date(Date.now() - 1000 * 60 * 41).toISOString(),
  },
  {
    id: 're-04',
    title: 'Projected annual regulatory drag eliminated',
    source: 'scenario',
    jurisdiction: 'NYC',
    asset_label: '1250 West Loop Tower',
    asset_type: 'office',
    severity: 'info',
    financial_consequence: '−$12.6M hold-period compliance exposure removed',
    created_at: new Date(Date.now() - 1000 * 60 * 78).toISOString(),
  },
  {
    id: 're-05',
    title: 'Asset moved to compliance-ready status',
    source: 'compliance',
    jurisdiction: 'EU',
    asset_label: 'Canal Logistics Park',
    asset_type: 'logistics',
    severity: 'info',
    financial_consequence: 'Stabilized value preserved +$22.4M',
    created_at: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
  },
  {
    id: 're-06',
    title: 'Retrofit pressure window narrowed on envelope',
    source: 'scenario',
    jurisdiction: 'California',
    asset_label: 'Sierra Foothills Asset',
    asset_type: 'mixed_use',
    severity: 'warning',
    financial_consequence: 'Retrofit reserve requirement reduced',
    created_at: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
  },
  {
    id: 're-07',
    title: 'Jurisdictional exposure recalculated',
    source: 'compliance',
    jurisdiction: 'UAE',
    asset_label: 'Al Reem Tower · Phase II',
    asset_type: 'office',
    severity: 'info',
    financial_consequence: 'Future-proofing confidence improved',
    created_at: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
  },
];

function fmtUSD(v: number) {
  if (Math.abs(v) >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (Math.abs(v) >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
  return `$${v.toFixed(0)}`;
}

function MetricCard({
  label,
  value,
  sub,
  tone = 'emerald',
  icon: Icon,
}: {
  label: string;
  value: string;
  sub: string;
  tone?: 'emerald' | 'neutral';
  icon: typeof Scale;
}) {
  const iconBg =
    tone === 'emerald' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 text-gray-500';
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className="w-3 h-3" strokeWidth={2.2} />
        </div>
        <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">
          {label}
        </p>
      </div>
      <p className="text-[30px] font-bold text-gray-900 tracking-tight tabular-nums leading-none">
        {value}
      </p>
      <p className="text-[11px] text-gray-500 mt-2.5 leading-[1.55]">{sub}</p>
    </div>
  );
}

function CostExposurePanel() {
  const traditional = 1.8;
  const homnox = 0;
  const holdPeriod = 10;
  const protectedValue = 22.4;
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Scale className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Regulatory Cost Exposure</p>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1.5">
          <ArrowDownRight className="w-3 h-3" strokeWidth={2.5} />
          Drag Eliminated
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-end">
        <div className="md:col-span-3 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] font-semibold text-gray-500 tracking-[0.06em]">
                Traditional · Annual compliance drag
              </p>
              <p className="text-[13px] font-bold text-gray-900 tabular-nums">
                ${traditional.toFixed(1)}M / yr
              </p>
            </div>
            <div className="h-3 bg-gray-50 rounded-full overflow-hidden">
              <div className="h-full bg-gray-400" style={{ width: '85%' }} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] font-semibold text-emerald-700 tracking-[0.06em]">
                Homnox · Annual compliance drag
              </p>
              <p className="text-[13px] font-bold text-gray-900 tabular-nums">
                ${homnox.toFixed(1)} / yr
              </p>
            </div>
            <div className="h-3 bg-gray-50 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: '2%' }} />
            </div>
          </div>
          <p className="text-[11px] text-gray-500">
            Homnox eliminates or reduces recurring compliance penalties that would otherwise erode
            NOI.
          </p>
        </div>

        <div className="md:col-span-2 grid grid-cols-1 gap-3">
          <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-4">
            <p className="text-[10px] font-semibold text-emerald-700 uppercase tracking-[0.14em] mb-1">
              Annual Cost Avoided
            </p>
            <p className="text-[18px] font-bold text-gray-900 tabular-nums">
              ${(traditional - homnox).toFixed(1)}M
            </p>
          </div>
          <div className="rounded-xl bg-gray-50/70 border border-gray-100 p-4">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em] mb-1">
              Hold-Period Value Protected
            </p>
            <p className="text-[18px] font-bold text-gray-900 tabular-nums">
              ${(traditional * holdPeriod).toFixed(1)}M
            </p>
          </div>
          <div className="rounded-xl bg-gray-50/70 border border-gray-100 p-4">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em] mb-1">
              Asset Value Preserved
            </p>
            <p className="text-[18px] font-bold text-gray-900 tabular-nums">
              +${protectedValue.toFixed(1)}M
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function EmbodiedCarbonPanel() {
  const trad = 520;
  const homnox = 312;
  const reduction = Math.round(((trad - homnox) / trad) * 100);
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">
            Embodied Carbon &amp; Future Compliance Exposure
          </p>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold tracking-[0.12em] uppercase">
          Exposure −{reduction}%
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-5">
        {[
          { label: 'Traditional', value: `${trad} kg CO₂/m²` },
          { label: 'Homnox', value: `${homnox} kg CO₂/m²` },
          { label: 'Reduction', value: `−${reduction}%` },
          { label: 'Future Penalty Risk', value: 'Low' },
        ].map((m) => (
          <div key={m.label}>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">
              {m.label}
            </p>
            <p className="text-[15px] font-bold text-gray-900 tabular-nums tracking-tight">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between text-[10.5px] text-gray-500 mb-1.5">
            <span>Traditional</span>
            <span className="tabular-nums">{trad} kg CO₂/m²</span>
          </div>
          <div className="h-3 rounded-full bg-gray-50 overflow-hidden">
            <div className="h-full bg-gray-400" style={{ width: '100%' }} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between text-[10.5px] text-emerald-700 mb-1.5">
            <span>Homnox</span>
            <span className="tabular-nums text-gray-500">{homnox} kg CO₂/m²</span>
          </div>
          <div className="h-3 rounded-full bg-gray-50 overflow-hidden">
            <div
              className="h-full bg-emerald-500"
              style={{ width: `${(homnox / trad) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <p className="text-[11px] text-gray-500 mt-5">
        Lower embodied carbon reduces long-term regulatory exposure and future retrofit pressure.
      </p>
    </section>
  );
}

function NoiValuePanel() {
  const annualDrag = 1.8;
  const capRate = 0.055;
  const stabilizedValuePreserved = annualDrag / capRate;
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <DollarSign className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">NOI and Asset Value Impact</p>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold tracking-[0.12em] uppercase">
          NOI Drag Removed
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="rounded-xl border border-gray-100 p-4">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.14em] mb-1">
            Traditional NOI Impact
          </p>
          <p className="text-[18px] font-bold text-gray-900 tabular-nums">
            −${annualDrag.toFixed(1)}M / yr
          </p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <p className="text-[10px] font-semibold text-emerald-700 uppercase tracking-[0.14em] mb-1">
            Homnox NOI Drag
          </p>
          <p className="text-[18px] font-bold text-gray-900 tabular-nums">$0 / yr</p>
        </div>
        <div className="rounded-xl border border-gray-100 p-4">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.14em] mb-1">
            Stabilized Value Preserved
          </p>
          <p className="text-[18px] font-bold text-gray-900 tabular-nums">
            +${stabilizedValuePreserved.toFixed(1)}M
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-gray-50/70 border border-gray-100 p-4">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.12em] mb-1">
            Exit Discount Avoided
          </p>
          <p className="text-[15px] font-bold text-gray-900 tabular-nums">−180 bps</p>
        </div>
        <div className="rounded-xl bg-gray-950 text-white p-4">
          <p className="text-[10.5px] text-gray-300 leading-[1.55]">
            Penalty avoidance preserves NOI, which supports higher valuation and cleaner exit
            underwriting.
          </p>
        </div>
      </div>
    </section>
  );
}

function ExitLiquidityPanel() {
  const rows = [
    {
      label: 'Brown Asset Discount Risk',
      trad: 'Discounted',
      homnox: 'Defended',
    },
    {
      label: 'Retrofit Burden',
      trad: 'Material',
      homnox: 'Minimal',
    },
    {
      label: 'Exit Friction',
      trad: 'Elevated',
      homnox: 'Low',
    },
    {
      label: 'Liquidity Profile',
      trad: 'Narrow Buyer Pool',
      homnox: 'Exit-Ready',
    },
  ];
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Landmark className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">
            Exit Liquidity and Brown Asset Risk
          </p>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold tracking-[0.12em] uppercase">
          Exit-Ready
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100">
        <div className="grid grid-cols-3 bg-gray-50/70 px-4 py-2.5">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
            Dimension
          </p>
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
            Traditional
          </p>
          <p className="text-[10px] font-semibold text-emerald-700 uppercase tracking-[0.12em]">
            Homnox
          </p>
        </div>
        {rows.map((r) => (
          <div
            key={r.label}
            className="grid grid-cols-3 px-4 py-3 border-t border-gray-50 items-center"
          >
            <p className="text-[12px] font-semibold text-gray-900 tracking-tight">{r.label}</p>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-700">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                {r.trad}
              </span>
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {r.homnox}
              </span>
            </div>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-gray-500 mt-5">
        Regulatory readiness reduces the probability of brown-asset discounting at exit.
      </p>
    </section>
  );
}

type ExposureRow = {
  region: string;
  label: string;
  exposure: 'Low' | 'Moderate' | 'High' | 'Very High';
  sensitivity: string;
  defense: 'Standard' | 'Strong' | 'Very Strong';
};

const exposureRows: ExposureRow[] = [
  {
    region: 'NYC',
    label: 'Local Law 97-style carbon penalty regime',
    exposure: 'Very High',
    sensitivity: '~$1.8M / yr modeled drag',
    defense: 'Very Strong',
  },
  {
    region: 'California',
    label: 'High-performance building regulation pressure',
    exposure: 'High',
    sensitivity: 'Retrofit reserve + escalating standards',
    defense: 'Strong',
  },
  {
    region: 'EU',
    label: 'Future carbon and EPC pressure',
    exposure: 'High',
    sensitivity: 'Brown-asset discount risk',
    defense: 'Very Strong',
  },
  {
    region: 'UAE',
    label: 'Premium future-proofing narrative',
    exposure: 'Moderate',
    sensitivity: 'Tenant and lender expectation',
    defense: 'Strong',
  },
];

const exposureTone: Record<ExposureRow['exposure'], string> = {
  Low: 'bg-gray-50 text-gray-600 border-gray-100',
  Moderate: 'bg-gray-50 text-gray-700 border-gray-100',
  High: 'bg-amber-50 text-amber-700 border-amber-100',
  'Very High': 'bg-rose-50 text-rose-700 border-rose-100',
};

const defenseTone: Record<ExposureRow['defense'], string> = {
  Standard: 'bg-gray-50 text-gray-700 border-gray-100',
  Strong: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  'Very Strong': 'bg-emerald-50 text-emerald-700 border-emerald-100',
};

function JurisdictionPanel({ geographyFilter }: { geographyFilter: string }) {
  const rows =
    geographyFilter === 'all'
      ? exposureRows
      : exposureRows.filter((r) => r.region === geographyFilter);
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Jurisdictional Exposure</p>
        </div>
        <span className="text-[10px] text-gray-400 tracking-[0.12em] uppercase">
          Modeled exposure · not legal guidance
        </span>
      </div>

      <div className="divide-y divide-gray-50">
        {rows.map((r) => (
          <div key={r.region} className="grid grid-cols-12 gap-4 py-4 items-center">
            <div className="col-span-12 md:col-span-4">
              <p className="text-[12.5px] font-semibold text-gray-900 tracking-tight">
                {r.region}
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5 leading-[1.5]">{r.label}</p>
            </div>
            <div className="col-span-6 md:col-span-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">
                Exposure
              </p>
              <span
                className={`inline-flex text-[9.5px] font-bold uppercase tracking-[0.14em] border rounded-full px-2 py-0.5 ${exposureTone[r.exposure]}`}
              >
                {r.exposure}
              </span>
            </div>
            <div className="col-span-6 md:col-span-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">
                Sensitivity
              </p>
              <p className="text-[11.5px] text-gray-700 leading-[1.5]">{r.sensitivity}</p>
            </div>
            <div className="col-span-12 md:col-span-2">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">
                Homnox Defense
              </p>
              <span
                className={`inline-flex text-[9.5px] font-bold uppercase tracking-[0.14em] border rounded-full px-2 py-0.5 ${defenseTone[r.defense]}`}
              >
                {r.defense}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const severityStyles: Record<Severity, string> = {
  info: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  warning: 'bg-amber-50 text-amber-700 border-amber-100',
  critical: 'bg-rose-50 text-rose-700 border-rose-100',
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function EventStreamPanel({ events }: { events: RegEvent[] }) {
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Waves className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Regulatory Event Stream</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700 tracking-[0.12em] uppercase">
          <span className="relative flex w-1.5 h-1.5">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
            <span className="relative w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </span>
          Streaming
        </span>
      </div>
      <ul className="divide-y divide-gray-50">
        {events.slice(0, 10).map((e) => (
          <li key={e.id} className="py-3.5 flex items-start gap-4">
            <div className="shrink-0 w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center">
              <CircleDot
                className={`w-3.5 h-3.5 ${
                  e.severity === 'warning'
                    ? 'text-amber-600'
                    : e.severity === 'critical'
                    ? 'text-rose-600'
                    : 'text-emerald-600'
                }`}
                strokeWidth={2}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-[12.5px] font-semibold text-gray-900 tracking-tight">
                  {e.title}
                </p>
                <span
                  className={`text-[9.5px] font-bold uppercase tracking-[0.14em] border rounded-full px-2 py-0.5 ${severityStyles[e.severity]}`}
                >
                  {e.severity}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10.5px] text-gray-400 mt-1 flex-wrap">
                <span>{sourceLabels[e.source] ?? e.source}</span>
                <span className="text-gray-200">·</span>
                <span>{e.jurisdiction}</span>
                <span className="text-gray-200">·</span>
                <span>{e.asset_label}</span>
                <span className="text-gray-200">·</span>
                <span>{timeAgo(e.created_at)}</span>
              </div>
              <p className="text-[11px] text-emerald-700 font-semibold mt-2 leading-[1.55]">
                {e.financial_consequence}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CapitalInterpretation() {
  const items = [
    { label: 'Annual Regulatory Cost Avoided', value: '$1.8M', icon: TrendingDown },
    { label: 'Hold-Period Value Preserved', value: '$22.4M', icon: Coins },
    { label: 'NOI Protected', value: '+$1.8M / yr', icon: DollarSign },
    { label: 'Brown Asset Discount Avoided', value: '−180 bps', icon: ShieldCheck },
    { label: 'Compliance Confidence', value: '93 / 100', icon: Gauge },
  ];
  return (
    <section
      className="rounded-2xl overflow-hidden"
      style={{ boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}
    >
      <div className="bg-gray-950 text-white p-8">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-px h-5 bg-emerald-400" />
          <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-[0.2em]">
            Capital Interpretation
          </p>
        </div>
        <h3 className="text-xl font-bold tracking-tight mb-1">
          Compliance readiness, translated into capital outcomes.
        </h3>
        <p className="text-[12.5px] text-gray-400 max-w-2xl leading-[1.6] mb-8">
          Homnox does not just reduce carbon exposure — it protects NOI, preserves asset value,
          and reduces regulatory drag on capital.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
          {items.map(({ label, value, icon: Icon }) => (
            <div key={label} className="border-l border-white/10 pl-4">
              <div className="flex items-center gap-1.5 mb-2">
                <Icon className="w-3 h-3 text-emerald-400" strokeWidth={2.2} />
                <p className="text-[9.5px] font-semibold text-gray-400 uppercase tracking-[0.14em]">
                  {label}
                </p>
              </div>
              <p className="text-[20px] font-bold text-white tabular-nums tracking-tight">
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

type Filters = {
  geography: string;
  assetType: string;
  hold: HoldPeriod;
  scenario: string;
  severity: 'all' | Severity;
};

function FiltersBar({
  filters,
  setFilters,
  assetTypes,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  assetTypes: string[];
}) {
  const geographies = ['all', 'NYC', 'California', 'EU', 'UAE', 'Global'];
  const holds: HoldPeriod[] = ['5y', '7y', '10y'];
  const scenarios = [
    { v: 'base', l: 'Base' },
    { v: 'tight', l: 'Tight' },
    { v: 'aggressive', l: 'Aggressive' },
  ];
  const severities: ('all' | Severity)[] = ['all', 'warning', 'critical'];

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 px-5 py-3.5 flex items-center gap-4 flex-wrap"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center gap-1.5 text-gray-400">
        <Filter className="w-3 h-3" strokeWidth={2.5} />
        <span className="text-[10px] font-semibold tracking-[0.14em] uppercase">Filters</span>
      </div>

      <select
        value={filters.geography}
        onChange={(e) => setFilters({ ...filters, geography: e.target.value })}
        className="text-[11px] font-medium text-gray-700 bg-transparent border-0 focus:ring-0 focus:outline-none cursor-pointer"
      >
        {geographies.map((g) => (
          <option key={g} value={g}>
            {g === 'all' ? 'All geographies' : g}
          </option>
        ))}
      </select>

      <div className="h-4 w-px bg-gray-100" />

      <select
        value={filters.assetType}
        onChange={(e) => setFilters({ ...filters, assetType: e.target.value })}
        className="text-[11px] font-medium text-gray-700 bg-transparent border-0 focus:ring-0 focus:outline-none cursor-pointer"
      >
        <option value="all">All asset types</option>
        {assetTypes.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>

      <div className="h-4 w-px bg-gray-100" />

      <div className="inline-flex rounded-full border border-gray-100 p-0.5 bg-gray-50">
        {holds.map((h) => (
          <button
            key={h}
            onClick={() => setFilters({ ...filters, hold: h })}
            className={`px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full transition-colors ${
              filters.hold === h
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            {h}
          </button>
        ))}
      </div>

      <div className="h-4 w-px bg-gray-100" />

      <div className="inline-flex rounded-full border border-gray-100 p-0.5 bg-gray-50">
        {scenarios.map((s) => (
          <button
            key={s.v}
            onClick={() => setFilters({ ...filters, scenario: s.v })}
            className={`px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full transition-colors ${
              filters.scenario === s.v
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            {s.l}
          </button>
        ))}
      </div>

      <div className="h-4 w-px bg-gray-100" />

      <div className="inline-flex rounded-full border border-gray-100 p-0.5 bg-gray-50">
        {severities.map((s) => (
          <button
            key={s}
            onClick={() => setFilters({ ...filters, severity: s })}
            className={`px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full transition-colors ${
              filters.severity === s
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function RegulatoryDefenseView() {
  const [events, setEvents] = useState<RegEvent[]>(seedEvents);
  const [filters, setFilters] = useState<Filters>({
    geography: 'all',
    assetType: 'all',
    hold: '10y',
    scenario: 'base',
    severity: 'all',
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('regulatory_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(40);
      if (cancelled) return;
      if (data && data.length > 0) {
        setEvents([...(data as RegEvent[]), ...seedEvents]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const assetTypes = useMemo(
    () => Array.from(new Set(events.map((e) => e.asset_type).filter(Boolean))),
    [events]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (filters.geography !== 'all' && e.jurisdiction !== filters.geography) return false;
      if (filters.assetType !== 'all' && e.asset_type !== filters.assetType) return false;
      if (filters.severity !== 'all' && e.severity !== filters.severity) return false;
      return true;
    });
  }, [events, filters]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-10"
    >
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gray-950 flex items-center justify-center">
            <Scale className="w-4 h-4 text-emerald-400" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.18em]">
              Regulatory Defense
            </p>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              How compliance readiness protects NOI, value, and exit liquidity
            </h2>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1.5">
          <span className="relative flex w-1.5 h-1.5">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
            <span className="relative w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </span>
          <span className="text-[10px] font-semibold text-emerald-800 tracking-[0.12em] uppercase">
            Compliance-Ready
          </span>
        </div>
      </div>

      <FiltersBar filters={filters} setFilters={setFilters} assetTypes={assetTypes} />

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Regulatory Cost Avoided"
          value="$1.8M / yr"
          sub="Modeled annual penalty or compliance cost avoided"
          icon={TrendingDown}
        />
        <MetricCard
          label="Embedded Carbon Reduction"
          value="−40%"
          sub="Reduction in embodied carbon vs. traditional build"
          icon={FileText}
        />
        <MetricCard
          label="Compliance Confidence"
          value="93 / 100"
          sub="Confidence in meeting current and modeled future thresholds"
          icon={Gauge}
        />
        <MetricCard
          label="Protected NOI"
          value="+$1.8M / yr"
          sub="Income preserved by avoiding regulatory drag"
          icon={DollarSign}
        />
      </section>

      <CostExposurePanel />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <EmbodiedCarbonPanel />
        <NoiValuePanel />
      </div>

      <ExitLiquidityPanel />

      <JurisdictionPanel geographyFilter={filters.geography} />

      <EventStreamPanel events={filteredEvents} />

      <div className="flex items-center justify-center text-[10.5px] text-gray-400 gap-2">
        <ArrowUpRight className="w-3 h-3" strokeWidth={2} />
        Regulatory signals feed insurance, refinance, and exit underwriting models.
      </div>

      <CapitalInterpretation />
    </motion.div>
  );
}
