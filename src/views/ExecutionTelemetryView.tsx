import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Cpu,
  Truck,
  Ruler,
  Network,
  Radio,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Clock,
  ArrowUpRight,
  Gauge,
  Filter,
  Waves,
  CircleDot,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

type Severity = 'info' | 'warning' | 'critical';
type TimeWindow = '24h' | '7d' | '30d';

type TelemetryEvent = {
  id: string;
  title: string;
  source_layer: string;
  severity: Severity;
  asset_label: string;
  region: string;
  operational_consequence: string;
  capital_consequence: string;
  confidence: number;
  created_at: string;
};

const sourceLayerLabels: Record<string, string> = {
  robotic_print: 'Robotic Print',
  material_feed: 'Material Feed',
  structural_qa: 'Structural QA',
  orchestration: 'Orchestration',
  supplier: 'Supplier Routing',
};

const seedEvents: TelemetryEvent[] = [
  {
    id: 'tl-01',
    title: 'Consortium uptime recovered to 88.4%',
    source_layer: 'robotic_print',
    severity: 'info',
    asset_label: 'Al Reem Tower · Phase II',
    region: 'UAE',
    operational_consequence: 'Execution continuity restored across 3 active cells',
    capital_consequence: 'Critical path protected · no tranche delay',
    confidence: 94,
    created_at: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
  },
  {
    id: 'tl-02',
    title: 'Extrusion variance normalized inside tolerance band',
    source_layer: 'structural_qa',
    severity: 'info',
    asset_label: '1250 West Loop Tower',
    region: 'US',
    operational_consequence: 'Avg variance returned to ±2.1 mm (engineered ±2.5 mm)',
    capital_consequence: 'Structural confidence score lifted to 96',
    confidence: 96,
    created_at: new Date(Date.now() - 1000 * 60 * 11).toISOString(),
  },
  {
    id: 'tl-03',
    title: 'Micro-delay detected in material route B — rerouted successfully',
    source_layer: 'supplier',
    severity: 'warning',
    asset_label: 'Canal Logistics Park',
    region: 'Europe',
    operational_consequence: 'Alternate supplier engaged in 3.2h',
    capital_consequence: 'Schedule risk avoided · delivery continuity preserved',
    confidence: 91,
    created_at: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
  },
  {
    id: 'tl-04',
    title: 'Structural QA checkpoint passed',
    source_layer: 'structural_qa',
    severity: 'info',
    asset_label: 'Al Reem Tower · Phase II',
    region: 'UAE',
    operational_consequence: 'Interlayer consistency score 98.2',
    capital_consequence: 'Milestone integrity verified · tranche release confidence high',
    confidence: 97,
    created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  },
  {
    id: 'tl-05',
    title: 'No schedule breach after supplier substitution',
    source_layer: 'orchestration',
    severity: 'info',
    asset_label: 'Sunbelt Industrial I',
    region: 'US',
    operational_consequence: 'Orchestration layer re-sequenced 14 pours',
    capital_consequence: 'Reforecast reliability preserved',
    confidence: 93,
    created_at: new Date(Date.now() - 1000 * 60 * 67).toISOString(),
  },
  {
    id: 'tl-06',
    title: 'Robotic cell torque anomaly detected — auto-compensated',
    source_layer: 'robotic_print',
    severity: 'warning',
    asset_label: '1250 West Loop Tower',
    region: 'US',
    operational_consequence: 'Cell re-calibrated in 4m 12s',
    capital_consequence: 'Uptime impact <0.3%',
    confidence: 90,
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: 'tl-07',
    title: 'Material feed flow stabilized across three cells',
    source_layer: 'material_feed',
    severity: 'info',
    asset_label: 'Canal Logistics Park',
    region: 'Europe',
    operational_consequence: 'Feed rate variance <1.4%',
    capital_consequence: 'No impact on critical path',
    confidence: 97,
    created_at: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
  },
  {
    id: 'tl-08',
    title: 'Node congestion resolved — 3.2h saved',
    source_layer: 'orchestration',
    severity: 'info',
    asset_label: 'Al Reem Tower · Phase II',
    region: 'UAE',
    operational_consequence: 'Site orchestration reflowed logistics queue',
    capital_consequence: 'Insurance underwriting stability reinforced',
    confidence: 92,
    created_at: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
  },
];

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
  tone?: 'emerald' | 'amber' | 'neutral';
  icon: typeof Activity;
}) {
  const ring =
    tone === 'emerald'
      ? 'border-emerald-100'
      : tone === 'amber'
      ? 'border-amber-100'
      : 'border-gray-100';
  const dot =
    tone === 'emerald'
      ? 'bg-emerald-500'
      : tone === 'amber'
      ? 'bg-amber-500'
      : 'bg-gray-400';
  const iconColor =
    tone === 'emerald'
      ? 'text-emerald-600'
      : tone === 'amber'
      ? 'text-amber-600'
      : 'text-gray-500';
  return (
    <div
      className={`bg-white rounded-2xl border ${ring} p-6`}
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon className={`w-3.5 h-3.5 ${iconColor}`} strokeWidth={2} />
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">
            {label}
          </p>
        </div>
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      </div>
      <p className="text-[30px] font-bold text-gray-900 tracking-tight tabular-nums leading-none">
        {value}
      </p>
      <p className="text-[11px] text-gray-500 mt-2.5 leading-[1.5]">{sub}</p>
    </div>
  );
}

const systemRows: {
  name: string;
  icon: typeof Cpu;
  status: 'Live' | 'Stable' | 'Alert';
  updated: string;
  confidence: number;
  impact: string;
}[] = [
  {
    name: 'Robotic Print Systems',
    icon: Cpu,
    status: 'Live',
    updated: 'Updated 12s ago',
    confidence: 94,
    impact: 'No impact on critical path',
  },
  {
    name: 'Material Feed Systems',
    icon: Truck,
    status: 'Stable',
    updated: 'Updated 38s ago',
    confidence: 97,
    impact: 'No impact on critical path',
  },
  {
    name: 'Structural QA Sensors',
    icon: Ruler,
    status: 'Live',
    updated: 'Updated 9s ago',
    confidence: 96,
    impact: 'Structural confidence score 96',
  },
  {
    name: 'Site Orchestration Layer',
    icon: Network,
    status: 'Stable',
    updated: 'Updated 22s ago',
    confidence: 92,
    impact: 'Schedule risk contained within envelope',
  },
  {
    name: 'Supplier Routing Network',
    icon: Radio,
    status: 'Alert',
    updated: 'Updated 1m 4s ago',
    confidence: 88,
    impact: '1 micro-delay active · alternate route engaged',
  },
];

const statusStyles: Record<'Live' | 'Stable' | 'Alert', string> = {
  Live: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  Stable: 'bg-gray-50 text-gray-700 border-gray-100',
  Alert: 'bg-amber-50 text-amber-700 border-amber-100',
};

function SystemStatusPanel() {
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Live Execution Status</p>
        </div>
        <span className="text-[10px] text-gray-400 tracking-[0.12em] uppercase">
          5 active layers
        </span>
      </div>
      <div className="divide-y divide-gray-50">
        {systemRows.map(({ name, icon: Icon, status, updated, confidence, impact }) => (
          <div key={name} className="flex items-center gap-4 py-3.5">
            <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
              <Icon className="w-3.5 h-3.5 text-gray-600" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-[13px] font-semibold text-gray-900 tracking-tight">
                  {name}
                </p>
                <span
                  className={`text-[9.5px] font-bold uppercase tracking-[0.14em] border rounded-full px-2 py-0.5 ${statusStyles[status]}`}
                >
                  {status}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">{impact}</p>
            </div>
            <div className="hidden md:flex items-center gap-5 shrink-0">
              <div className="text-right">
                <p className="text-[9.5px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
                  Confidence
                </p>
                <p className="text-[13px] font-bold text-gray-900 tabular-nums">
                  {confidence}%
                </p>
              </div>
              <div className="w-24">
                <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      status === 'Alert' ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${confidence}%` }}
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">{updated}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PrecisionPanel() {
  const targetLow = -2.5;
  const targetHigh = 2.5;
  const currentVariance = 2.1;
  const peak = 3.1;
  const risk = 4.0;

  const scale = 5.2;
  const toPct = (v: number) => ((v + scale) / (scale * 2)) * 100;

  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Ruler className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Precision & Tolerance</p>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3 h-3" strokeWidth={2.5} />
          Inside Engineered Band
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-5 mb-6">
        {[
          { label: 'Tolerance Envelope', value: '±2.5 mm' },
          { label: 'Avg Variance', value: `±${currentVariance.toFixed(1)} mm` },
          { label: 'Peak Deviation', value: `±${peak.toFixed(1)} mm` },
          { label: 'Interlayer Score', value: '98.2' },
          { label: 'Structural Confidence', value: '96 / 100' },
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

      <div className="relative h-14 bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
        <div
          className="absolute inset-y-0 bg-emerald-50"
          style={{
            left: `${toPct(targetLow)}%`,
            width: `${toPct(targetHigh) - toPct(targetLow)}%`,
          }}
        />
        <div
          className="absolute inset-y-0 bg-amber-50"
          style={{
            left: `${toPct(-risk)}%`,
            width: `${toPct(-targetLow) - toPct(-risk)}%`,
          }}
        />
        <div
          className="absolute inset-y-0 bg-amber-50"
          style={{
            left: `${toPct(targetHigh)}%`,
            width: `${toPct(risk) - toPct(targetHigh)}%`,
          }}
        />
        <div
          className="absolute top-0 bottom-0 w-px bg-emerald-600"
          style={{ left: `${toPct(0)}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20"
          style={{ left: `calc(${toPct(currentVariance)}% - 6px)` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-500"
          style={{ left: `calc(${toPct(peak)}% - 4px)` }}
        />
        <div className="absolute top-1 left-2 text-[9px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
          −{risk.toFixed(1)}
        </div>
        <div className="absolute top-1 right-2 text-[9px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
          +{risk.toFixed(1)}
        </div>
      </div>
      <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
        <p className="text-[11px] text-gray-500">
          Current variance remains inside engineered tolerance band.
        </p>
        <div className="flex items-center gap-3 text-[10px] text-gray-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Current
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Peak
          </span>
        </div>
      </div>
    </section>
  );
}

function ResiliencePanel({ events }: { events: TelemetryEvent[] }) {
  const recent = events
    .filter((e) => e.source_layer === 'supplier' || e.source_layer === 'orchestration')
    .slice(0, 4);

  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center gap-2 mb-5">
        <Network className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
        <p className="text-[11px] font-semibold text-gray-700">Supply Chain Resilience</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-5 mb-6">
        {[
          { label: 'Micro-Delays Detected', value: '14' },
          { label: 'Rerouted Successfully', value: '14 / 14' },
          { label: 'Avg Reroute Time', value: '3.2 h' },
          { label: 'Critical Path Breaches', value: '0' },
          { label: 'Supplier Redundancy', value: '3.4× coverage' },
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

      <div className="border-t border-gray-50 pt-5 space-y-3">
        {recent.length === 0 && (
          <p className="text-[11px] text-gray-400">No disruptions in the selected window.</p>
        )}
        {recent.map((e) => (
          <div key={e.id} className="flex items-start gap-3">
            <span
              className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                e.severity === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            <div className="min-w-0">
              <p className="text-[12px] text-gray-800 leading-[1.55]">{e.title}</p>
              <p className="text-[10.5px] text-gray-500 mt-0.5">{e.capital_consequence}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CapitalImpactPanel() {
  const cards: { title: string; body: string; icon: typeof ShieldCheck }[] = [
    {
      title: 'Schedule Protection',
      body: '14 micro-delays absorbed with no milestone breach.',
      icon: Clock,
    },
    {
      title: 'Insurance Confidence',
      body: 'Stable execution telemetry supports lower underwriting uncertainty.',
      icon: ShieldCheck,
    },
    {
      title: 'Capital Release Readiness',
      body: 'Milestone integrity verified — tranche release confidence high.',
      icon: ArrowUpRight,
    },
    {
      title: 'Reforecast Reliability',
      body: 'Execution data improves NOI and stabilization forecast confidence.',
      icon: Gauge,
    },
  ];

  return (
    <section>
      <div className="flex items-center gap-2 mb-5">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h3 className="text-sm font-semibold text-gray-900 tracking-tight">
            Capital Impact of Execution Telemetry
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            How live evidence protects capital outcomes
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ title, body, icon: Icon }) => (
          <div
            key={title}
            className="bg-white rounded-2xl border border-gray-100 p-5"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center mb-3">
              <Icon className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2} />
            </div>
            <p className="text-[12.5px] font-semibold text-gray-900 tracking-tight">
              {title}
            </p>
            <p className="text-[11.5px] text-gray-500 mt-1.5 leading-[1.55]">{body}</p>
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

function EventStreamPanel({ events }: { events: TelemetryEvent[] }) {
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Waves className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Live Telemetry Event Stream</p>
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
                <span>{sourceLayerLabels[e.source_layer] ?? e.source_layer}</span>
                <span className="text-gray-200">·</span>
                <span>{e.asset_label}</span>
                {e.region && (
                  <>
                    <span className="text-gray-200">·</span>
                    <span>{e.region}</span>
                  </>
                )}
                <span className="text-gray-200">·</span>
                <span>{timeAgo(e.created_at)}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 mt-2">
                <p className="text-[11px] text-gray-600 leading-[1.55]">
                  <span className="text-gray-400">Operational · </span>
                  {e.operational_consequence}
                </p>
                <p className="text-[11px] text-gray-600 leading-[1.55]">
                  <span className="text-emerald-600 font-semibold">Capital · </span>
                  {e.capital_consequence}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function InterpretationPanel() {
  const mappings: { signal: string; target: string }[] = [
    { signal: 'Robotic uptime', target: 'Execution continuity score' },
    { signal: 'Extrusion variance', target: 'Structural confidence score' },
    { signal: 'Supplier rerouting success', target: 'Schedule protection score' },
    { signal: 'QA pass rate', target: 'Tranche release confidence' },
    { signal: 'Telemetry stability', target: 'Insurance / refinance confidence' },
  ];
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center gap-2 mb-5">
        <Gauge className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
        <p className="text-[11px] font-semibold text-gray-700">
          How Telemetry Feeds Risk &amp; Capital Models
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {mappings.map((m) => (
          <div
            key={m.signal}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50/60 border border-gray-100"
          >
            <span className="text-[12px] font-semibold text-gray-900 tracking-tight">
              {m.signal}
            </span>
            <span className="flex-1 h-px bg-gradient-to-r from-gray-200 via-emerald-200 to-gray-200" />
            <ArrowUpRight className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
            <span className="text-[12px] text-emerald-700 font-semibold tracking-tight">
              {m.target}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

type Filters = {
  window: TimeWindow;
  asset: string;
  region: string;
  severity: 'all' | Severity;
  partner: string;
};

function FiltersBar({
  filters,
  setFilters,
  assets,
  regions,
  partners,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  assets: string[];
  regions: string[];
  partners: string[];
}) {
  const windows: TimeWindow[] = ['24h', '7d', '30d'];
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

      <div className="inline-flex rounded-full border border-gray-100 p-0.5 bg-gray-50">
        {windows.map((w) => (
          <button
            key={w}
            onClick={() => setFilters({ ...filters, window: w })}
            className={`px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full transition-colors ${
              filters.window === w
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      <div className="h-4 w-px bg-gray-100" />

      <select
        value={filters.asset}
        onChange={(e) => setFilters({ ...filters, asset: e.target.value })}
        className="text-[11px] font-medium text-gray-700 bg-transparent border-0 focus:ring-0 focus:outline-none cursor-pointer"
      >
        <option value="all">All assets</option>
        {assets.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>

      <div className="h-4 w-px bg-gray-100" />

      <select
        value={filters.region}
        onChange={(e) => setFilters({ ...filters, region: e.target.value })}
        className="text-[11px] font-medium text-gray-700 bg-transparent border-0 focus:ring-0 focus:outline-none cursor-pointer"
      >
        <option value="all">All regions</option>
        {regions.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>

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

      <div className="h-4 w-px bg-gray-100" />

      <select
        value={filters.partner}
        onChange={(e) => setFilters({ ...filters, partner: e.target.value })}
        className="text-[11px] font-medium text-gray-700 bg-transparent border-0 focus:ring-0 focus:outline-none cursor-pointer"
      >
        <option value="all">All execution partners</option>
        {partners.map((p) => (
          <option key={p} value={p}>
            {sourceLayerLabels[p] ?? p}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ExecutionTelemetryView() {
  const [events, setEvents] = useState<TelemetryEvent[]>(seedEvents);
  const [filters, setFilters] = useState<Filters>({
    window: '24h',
    asset: 'all',
    region: 'all',
    severity: 'all',
    partner: 'all',
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cutoff = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString();
      const { data } = await supabase
        .from('telemetry_events')
        .select('*')
        .gte('created_at', cutoff)
        .order('created_at', { ascending: false })
        .limit(40);
      if (cancelled) return;
      if (data && data.length > 0) {
        setEvents([...(data as TelemetryEvent[]), ...seedEvents]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const windowMs =
    filters.window === '24h'
      ? 1000 * 60 * 60 * 24
      : filters.window === '7d'
      ? 1000 * 60 * 60 * 24 * 7
      : 1000 * 60 * 60 * 24 * 30;

  const filtered = useMemo(() => {
    const cutoff = Date.now() - windowMs;
    return events.filter((e) => {
      const t = new Date(e.created_at).getTime();
      if (t < cutoff) return false;
      if (filters.asset !== 'all' && e.asset_label !== filters.asset) return false;
      if (filters.region !== 'all' && e.region !== filters.region) return false;
      if (filters.severity !== 'all' && e.severity !== filters.severity) return false;
      if (filters.partner !== 'all' && e.source_layer !== filters.partner) return false;
      return true;
    });
  }, [events, filters, windowMs]);

  const assets = useMemo(
    () => Array.from(new Set(events.map((e) => e.asset_label).filter(Boolean))),
    [events]
  );
  const regions = useMemo(
    () => Array.from(new Set(events.map((e) => e.region).filter(Boolean))),
    [events]
  );
  const partners = useMemo(
    () => Array.from(new Set(events.map((e) => e.source_layer).filter(Boolean))),
    [events]
  );

  const warnings = filtered.filter((e) => e.severity !== 'info').length;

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
            <Activity className="w-4 h-4 text-emerald-400" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.18em]">
              Execution Telemetry
            </p>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Live operational signals from the execution layer
            </h2>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1.5">
          <span className="relative flex w-1.5 h-1.5">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
            <span className="relative w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </span>
          <span className="text-[10px] font-semibold text-emerald-800 tracking-[0.12em] uppercase">
            {filtered.length} signals · {warnings} under watch
          </span>
        </div>
      </div>

      <FiltersBar
        filters={filters}
        setFilters={setFilters}
        assets={assets}
        regions={regions}
        partners={partners}
      />

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Robotic Consortium Uptime"
          value="88.4%"
          sub="Aggregated uptime across active execution partners"
          tone="emerald"
          icon={Cpu}
        />
        <MetricCard
          label="Structural Extrusion Variance"
          value="±2.5 mm"
          sub="Measured against approved tolerance envelope"
          tone="emerald"
          icon={Ruler}
        />
        <MetricCard
          label="Supply Chain Micro-Delays"
          value="14"
          sub="Rerouted successfully without schedule breach"
          tone="amber"
          icon={AlertTriangle}
        />
        <MetricCard
          label="Execution Confidence Score"
          value="94 / 100"
          sub="Live confidence in build continuity and milestone integrity"
          tone="emerald"
          icon={ShieldCheck}
        />
      </section>

      <SystemStatusPanel />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <PrecisionPanel />
        <ResiliencePanel events={filtered} />
      </div>

      <CapitalImpactPanel />

      <EventStreamPanel events={filtered} />

      <InterpretationPanel />
    </motion.div>
  );
}
