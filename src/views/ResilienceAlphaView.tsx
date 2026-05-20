import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  TrendingDown,
  Clock,
  Coins,
  Wind,
  Droplets,
  Flame,
  Activity,
  Thermometer,
  Filter,
  ArrowDownRight,
  ArrowUpRight,
  CircleDot,
  Waves,
  Landmark,
  Gauge,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

type Severity = 'info' | 'warning' | 'critical';
type Horizon = '1y' | '5y' | '10y';

type ResilienceEvent = {
  id: string;
  title: string;
  source: string;
  hazard: string;
  severity: Severity;
  asset_label: string;
  geography: string;
  financial_consequence: string;
  risk_consequence: string;
  created_at: string;
};

const sourceLabels: Record<string, string> = {
  structural: 'Structural Model',
  telemetry: 'Live Telemetry',
  underwriting: 'Underwriting Model',
  scenario: 'Scenario Engine',
  mitigation: 'Mitigation Layer',
};

const seedEvents: ResilienceEvent[] = [
  {
    id: 'rl-01',
    title: 'Structural tolerance stability confirmed',
    source: 'structural',
    hazard: 'none',
    severity: 'info',
    asset_label: '1250 West Loop Tower',
    geography: 'US',
    financial_consequence: 'Projected loss severity reduced by 40 bps',
    risk_consequence: 'Structural confidence lifted to 96',
    created_at: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
  },
  {
    id: 'rl-02',
    title: 'Wind-load resilience threshold passed',
    source: 'scenario',
    hazard: 'wind',
    severity: 'info',
    asset_label: 'Al Reem Tower · Phase II',
    geography: 'UAE',
    financial_consequence: 'Modeled hurricane LGD reduced to 9%',
    risk_consequence: 'Cat bond trigger distance widened',
    created_at: new Date(Date.now() - 1000 * 60 * 19).toISOString(),
  },
  {
    id: 'rl-03',
    title: 'Telemetry anomaly resolved before failure propagation',
    source: 'telemetry',
    hazard: 'none',
    severity: 'warning',
    asset_label: 'Sunbelt Industrial I',
    geography: 'US',
    financial_consequence: 'Avoided an estimated $1.2M in loss exposure',
    risk_consequence: 'Underwriting confidence preserved',
    created_at: new Date(Date.now() - 1000 * 60 * 36).toISOString(),
  },
  {
    id: 'rl-04',
    title: 'Insurance confidence score improved',
    source: 'underwriting',
    hazard: 'none',
    severity: 'info',
    asset_label: 'Portfolio',
    geography: 'Global',
    financial_consequence: 'Modeled premium improvement −29%',
    risk_consequence: 'Hold-period savings revised to $3.4M',
    created_at: new Date(Date.now() - 1000 * 60 * 58).toISOString(),
  },
  {
    id: 'rl-05',
    title: 'Modeled downtime reduced after mitigation update',
    source: 'mitigation',
    hazard: 'flood',
    severity: 'info',
    asset_label: 'Canal Logistics Park',
    geography: 'Europe',
    financial_consequence: 'Recovery window shortened by 2.8 months',
    risk_consequence: 'NOI continuity improved',
    created_at: new Date(Date.now() - 1000 * 60 * 92).toISOString(),
  },
  {
    id: 'rl-06',
    title: 'Wildfire ember resistance verified on envelope',
    source: 'structural',
    hazard: 'wildfire',
    severity: 'info',
    asset_label: 'Sierra Foothills Asset',
    geography: 'US',
    financial_consequence: 'Protected value lifted +$4.1M',
    risk_consequence: 'Premium surcharge removed',
    created_at: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
  },
  {
    id: 'rl-07',
    title: 'Seismic isolator telemetry nominal',
    source: 'telemetry',
    hazard: 'earthquake',
    severity: 'info',
    asset_label: '1250 West Loop Tower',
    geography: 'US',
    financial_consequence: 'LGD scenario distribution tightened',
    risk_consequence: 'Refinance confidence improved',
    created_at: new Date(Date.now() - 1000 * 60 * 205).toISOString(),
  },
  {
    id: 'rl-08',
    title: 'Heat-stress envelope performance exceeds baseline',
    source: 'scenario',
    hazard: 'heat',
    severity: 'info',
    asset_label: 'Al Reem Tower · Phase II',
    geography: 'UAE',
    financial_consequence: 'Operating downtime risk −18%',
    risk_consequence: 'Lender stress scenario cleared',
    created_at: new Date(Date.now() - 1000 * 60 * 280).toISOString(),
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
  icon: typeof ShieldCheck;
}) {
  const ring = 'border-gray-100';
  const iconBg = tone === 'emerald' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 text-gray-500';
  const valueColor = tone === 'emerald' ? 'text-gray-900' : 'text-gray-900';
  return (
    <div
      className={`bg-white rounded-2xl border ${ring} p-6`}
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${iconBg}`}>
            <Icon className="w-3 h-3" strokeWidth={2.2} />
          </div>
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">
            {label}
          </p>
        </div>
      </div>
      <p className={`text-[30px] font-bold tracking-tight tabular-nums leading-none ${valueColor}`}>
        {value}
      </p>
      <p className="text-[11px] text-gray-500 mt-2.5 leading-[1.55]">{sub}</p>
    </div>
  );
}

function LgdPanel() {
  const trad = 22;
  const homnox = 8;
  const reduction = Math.round(((trad - homnox) / trad) * 100);
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <TrendingDown className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">
            Resilience Impact on Loss Severity
          </p>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1.5">
          <ArrowDownRight className="w-3 h-3" strokeWidth={2.5} />
          LGD −{reduction}%
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-end">
        <div className="md:col-span-3 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] font-semibold text-gray-500 tracking-[0.06em]">
                Traditional LGD
              </p>
              <p className="text-[13px] font-bold text-gray-900 tabular-nums">{trad}%</p>
            </div>
            <div className="h-3 bg-gray-50 rounded-full overflow-hidden">
              <div className="h-full bg-gray-400" style={{ width: `${trad * 4}%` }} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] font-semibold text-emerald-700 tracking-[0.06em]">
                Homnox LGD
              </p>
              <p className="text-[13px] font-bold text-gray-900 tabular-nums">{homnox}%</p>
            </div>
            <div className="h-3 bg-gray-50 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${homnox * 4}%` }} />
            </div>
          </div>
          <p className="text-[11px] text-gray-500">Physical resilience reduces loss severity.</p>
        </div>

        <div className="md:col-span-2 grid grid-cols-1 gap-3">
          <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-4">
            <p className="text-[10px] font-semibold text-emerald-700 uppercase tracking-[0.14em] mb-1">
              Loss Severity Reduction
            </p>
            <p className="text-[18px] font-bold text-gray-900 tabular-nums">−{reduction}%</p>
          </div>
          <div className="rounded-xl bg-gray-50/70 border border-gray-100 p-4">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em] mb-1">
              Downside Removed
            </p>
            <p className="text-[18px] font-bold text-gray-900 tabular-nums">$14.2M</p>
          </div>
          <div className="rounded-xl bg-gray-50/70 border border-gray-100 p-4">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em] mb-1">
              Capital Protected
            </p>
            <p className="text-[18px] font-bold text-gray-900 tabular-nums">$42.8M</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function DowntimePanel() {
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Downtime &amp; Recovery</p>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold tracking-[0.12em] uppercase">
          −8.2 Months Recovery
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-6">
        {[
          { label: 'Estimated Downtime', value: '2–4 mo' },
          { label: 'Revenue Interruption', value: '−68%' },
          { label: 'Capital Recovery Speed', value: '2.4× faster' },
          { label: 'NOI Continuity', value: '92%' },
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

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between text-[10.5px] text-gray-500 mb-1.5">
            <span>Traditional · 6–12 months</span>
            <span className="tabular-nums">T+12mo</span>
          </div>
          <div className="relative h-3 rounded-full bg-gray-50 overflow-hidden">
            <div className="absolute inset-y-0 left-0 bg-gray-400" style={{ width: '100%' }} />
            <div
              className="absolute inset-y-0 bg-gray-200"
              style={{ left: '50%', right: 0 }}
            />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between text-[10.5px] text-emerald-700 mb-1.5">
            <span>Homnox · 2–4 months</span>
            <span className="tabular-nums text-gray-500">T+4mo</span>
          </div>
          <div className="relative h-3 rounded-full bg-gray-50 overflow-hidden">
            <div className="absolute inset-y-0 left-0 bg-emerald-500" style={{ width: '33%' }} />
          </div>
        </div>
      </div>

      <p className="text-[11px] text-gray-500 mt-5">
        Shorter downtime improves NOI continuity and accelerates capital recovery.
      </p>
    </section>
  );
}

function InsurancePanel() {
  const trad = 2.4;
  const homnox = 1.7;
  const savings = trad - homnox;
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Insurance Economics</p>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold tracking-[0.12em] uppercase">
          Premium −29%
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="rounded-xl border border-gray-100 p-4">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.14em] mb-1">
            Traditional Premium
          </p>
          <p className="text-[18px] font-bold text-gray-900 tabular-nums">${trad.toFixed(1)}M / yr</p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <p className="text-[10px] font-semibold text-emerald-700 uppercase tracking-[0.14em] mb-1">
            Homnox Premium
          </p>
          <p className="text-[18px] font-bold text-gray-900 tabular-nums">${homnox.toFixed(1)}M / yr</p>
        </div>
        <div className="rounded-xl border border-gray-100 p-4">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.14em] mb-1">
            Annual Savings
          </p>
          <p className="text-[18px] font-bold text-gray-900 tabular-nums">
            ${(savings * 1000).toFixed(0)}K
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {[
          { label: 'Hold-Period Savings (10y)', value: '$7.0M' },
          { label: 'Underwriting Confidence', value: '94 / 100' },
          { label: 'Telemetry Pricing Benefit', value: '−120 bps' },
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

      <div className="rounded-xl bg-gray-950 text-white p-4">
        <p className="text-[11.5px] leading-[1.6]">
          Physical resilience paired with live telemetry improves underwriting confidence and
          materially lowers insurance cost across the hold period.
        </p>
      </div>
    </section>
  );
}

function BridgePanel() {
  const rows = [
    { title: 'Structural precision', target: 'Lower defect probability' },
    { title: 'Real-time monitoring', target: 'Earlier fault detection' },
    { title: 'Verified execution milestones', target: 'Lower construction uncertainty' },
    { title: 'Stable operating telemetry', target: 'Improved insurance and refinance confidence' },
  ];
  return (
    <section>
      <div className="flex items-center gap-2 mb-5">
        <Gauge className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
        <p className="text-[11px] font-semibold text-gray-700">
          How Telemetry Feeds Loss &amp; Insurance Models
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {rows.map((r) => (
          <div
            key={r.title}
            className="bg-white rounded-2xl border border-gray-100 p-5"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
          >
            <p className="text-[12px] font-semibold text-gray-900 tracking-tight">{r.title}</p>
            <div className="h-px bg-gradient-to-r from-gray-200 via-emerald-200 to-transparent my-3" />
            <div className="inline-flex items-center gap-1.5 text-[12px] text-emerald-700 font-semibold tracking-tight">
              <ArrowUpRight className="w-3 h-3" strokeWidth={2.5} />
              {r.target}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

type HazardRow = {
  name: string;
  icon: typeof Wind;
  exposure: 'Low' | 'Moderate' | 'High' | 'Very High';
  traditional: number;
  homnox: number;
  protectedValue: number;
};

const hazardRows: HazardRow[] = [
  {
    name: 'Hurricane / Wind',
    icon: Wind,
    exposure: 'High',
    traditional: 25,
    homnox: 9,
    protectedValue: 6_800_000,
  },
  {
    name: 'Flood',
    icon: Droplets,
    exposure: 'Moderate',
    traditional: 18,
    homnox: 6,
    protectedValue: 4_200_000,
  },
  {
    name: 'Wildfire',
    icon: Flame,
    exposure: 'High',
    traditional: 22,
    homnox: 7,
    protectedValue: 5_600_000,
  },
  {
    name: 'Earthquake',
    icon: Activity,
    exposure: 'Moderate',
    traditional: 20,
    homnox: 8,
    protectedValue: 3_900_000,
  },
  {
    name: 'Heat Stress',
    icon: Thermometer,
    exposure: 'Very High',
    traditional: 12,
    homnox: 4,
    protectedValue: 2_100_000,
  },
];

const exposureTone: Record<HazardRow['exposure'], string> = {
  Low: 'bg-gray-50 text-gray-600 border-gray-100',
  Moderate: 'bg-gray-50 text-gray-700 border-gray-100',
  High: 'bg-amber-50 text-amber-700 border-amber-100',
  'Very High': 'bg-rose-50 text-rose-700 border-rose-100',
};

function HazardPanel({ hazardFilter }: { hazardFilter: string }) {
  const rows = hazardFilter === 'all' ? hazardRows : hazardRows.filter((r) => r.name.toLowerCase().includes(hazardFilter));
  const totalProtected = rows.reduce((s, r) => s + r.protectedValue, 0);
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">
            Hazard Exposure and Resilience Response
          </p>
        </div>
        <span className="text-[10px] font-semibold text-emerald-700 tracking-[0.12em] uppercase">
          Protected Value {fmtUSD(totalProtected)}
        </span>
      </div>

      <div className="divide-y divide-gray-50">
        {rows.map(({ name, icon: Icon, exposure, traditional, homnox, protectedValue }) => {
          const reduction = Math.round(((traditional - homnox) / traditional) * 100);
          return (
            <div key={name} className="grid grid-cols-12 gap-4 py-4 items-center">
              <div className="col-span-12 md:col-span-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5 text-gray-600" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-gray-900 tracking-tight">
                    {name}
                  </p>
                  <span
                    className={`inline-block mt-1 text-[9.5px] font-bold uppercase tracking-[0.14em] border rounded-full px-2 py-0.5 ${exposureTone[exposure]}`}
                  >
                    {exposure} exposure
                  </span>
                </div>
              </div>
              <div className="col-span-6 md:col-span-2">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
                  Traditional
                </p>
                <p className="text-[13px] font-bold text-gray-900 tabular-nums">{traditional}%</p>
              </div>
              <div className="col-span-6 md:col-span-2">
                <p className="text-[10px] font-semibold text-emerald-700 uppercase tracking-[0.12em]">
                  Homnox
                </p>
                <p className="text-[13px] font-bold text-gray-900 tabular-nums">{homnox}%</p>
              </div>
              <div className="col-span-6 md:col-span-2">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
                  Severity Cut
                </p>
                <p className="text-[13px] font-bold text-emerald-700 tabular-nums">−{reduction}%</p>
              </div>
              <div className="col-span-6 md:col-span-2 text-right md:text-right">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
                  Protected Value
                </p>
                <p className="text-[13px] font-bold text-gray-900 tabular-nums">
                  +{fmtUSD(protectedValue)}
                </p>
              </div>
            </div>
          );
        })}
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

function EventStream({ events }: { events: ResilienceEvent[] }) {
  return (
    <section
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Waves className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Resilience Event Stream</p>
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
                <span>{e.asset_label}</span>
                {e.geography && (
                  <>
                    <span className="text-gray-200">·</span>
                    <span>{e.geography}</span>
                  </>
                )}
                <span className="text-gray-200">·</span>
                <span>{timeAgo(e.created_at)}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 mt-2">
                <p className="text-[11px] text-gray-600 leading-[1.55]">
                  <span className="text-emerald-600 font-semibold">Financial · </span>
                  {e.financial_consequence}
                </p>
                <p className="text-[11px] text-gray-600 leading-[1.55]">
                  <span className="text-gray-400">Risk · </span>
                  {e.risk_consequence}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CapitalInterpretation() {
  const items = [
    { label: 'Downside Removed', value: '$14.2M', icon: TrendingDown },
    { label: 'Protected Value', value: '$42.8M', icon: ShieldCheck },
    { label: 'Premium Savings (10y)', value: '$7.0M', icon: Coins },
    { label: 'Faster Recovery Benefit', value: '+$3.6M NOI', icon: Clock },
    { label: 'Refinance / Lender Confidence', value: '+18 pts', icon: Landmark },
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
          Resilience, translated into capital outcomes.
        </h3>
        <p className="text-[12.5px] text-gray-400 max-w-2xl leading-[1.6] mb-8">
          Homnox resilience does not just improve buildings — it reduces loss severity, protects
          NOI continuity, and improves insurability.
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
  hazard: string;
  geography: string;
  asset: string;
  horizon: Horizon;
  severity: 'all' | Severity;
};

function FiltersBar({
  filters,
  setFilters,
  assets,
  geographies,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  assets: string[];
  geographies: string[];
}) {
  const hazards = [
    { value: 'all', label: 'All hazards' },
    { value: 'hurricane', label: 'Hurricane / Wind' },
    { value: 'flood', label: 'Flood' },
    { value: 'wildfire', label: 'Wildfire' },
    { value: 'earthquake', label: 'Earthquake' },
    { value: 'heat', label: 'Heat Stress' },
  ];
  const horizons: Horizon[] = ['1y', '5y', '10y'];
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
        value={filters.hazard}
        onChange={(e) => setFilters({ ...filters, hazard: e.target.value })}
        className="text-[11px] font-medium text-gray-700 bg-transparent border-0 focus:ring-0 focus:outline-none cursor-pointer"
      >
        {hazards.map((h) => (
          <option key={h.value} value={h.value}>
            {h.label}
          </option>
        ))}
      </select>

      <div className="h-4 w-px bg-gray-100" />

      <select
        value={filters.geography}
        onChange={(e) => setFilters({ ...filters, geography: e.target.value })}
        className="text-[11px] font-medium text-gray-700 bg-transparent border-0 focus:ring-0 focus:outline-none cursor-pointer"
      >
        <option value="all">All geographies</option>
        {geographies.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>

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

      <div className="inline-flex rounded-full border border-gray-100 p-0.5 bg-gray-50">
        {horizons.map((h) => (
          <button
            key={h}
            onClick={() => setFilters({ ...filters, horizon: h })}
            className={`px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full transition-colors ${
              filters.horizon === h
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

export default function ResilienceAlphaView() {
  const [events, setEvents] = useState<ResilienceEvent[]>(seedEvents);
  const [filters, setFilters] = useState<Filters>({
    hazard: 'all',
    geography: 'all',
    asset: 'all',
    horizon: '10y',
    severity: 'all',
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('resilience_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(40);
      if (cancelled) return;
      if (data && data.length > 0) {
        setEvents([...(data as ResilienceEvent[]), ...seedEvents]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const assets = useMemo(
    () => Array.from(new Set(events.map((e) => e.asset_label).filter(Boolean))),
    [events]
  );
  const geographies = useMemo(
    () => Array.from(new Set(events.map((e) => e.geography).filter(Boolean))),
    [events]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (filters.asset !== 'all' && e.asset_label !== filters.asset) return false;
      if (filters.geography !== 'all' && e.geography !== filters.geography) return false;
      if (filters.severity !== 'all' && e.severity !== filters.severity) return false;
      if (filters.hazard !== 'all') {
        const h = filters.hazard;
        if (!(e.hazard === h || (h === 'hurricane' && e.hazard === 'wind'))) {
          return false;
        }
      }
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
            <ShieldCheck className="w-4 h-4 text-emerald-400" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.18em]">
              Resilience Alpha
            </p>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              How physical resilience improves loss, downtime, and insurance outcomes
            </h2>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1.5">
          <span className="relative flex w-1.5 h-1.5">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
            <span className="relative w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </span>
          <span className="text-[10px] font-semibold text-emerald-800 tracking-[0.12em] uppercase">
            Resilience Live
          </span>
        </div>
      </div>

      <FiltersBar
        filters={filters}
        setFilters={setFilters}
        assets={assets}
        geographies={geographies}
      />

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Resilience Score"
          value="91 / 100"
          sub="Composite resilience across structure, materials, and telemetry"
          icon={ShieldCheck}
        />
        <MetricCard
          label="Loss Severity Reduction"
          value="−64%"
          sub="Reduction in projected LGD vs traditional construction"
          icon={TrendingDown}
        />
        <MetricCard
          label="Downtime Reduction"
          value="−8.2 mo"
          sub="Estimated recovery time improvement after major event"
          icon={Clock}
        />
        <MetricCard
          label="Insurance Premium Impact"
          value="−29%"
          sub="Modeled premium improvement from resilience and telemetry"
          icon={Coins}
        />
      </section>

      <LgdPanel />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <DowntimePanel />
        <InsurancePanel />
      </div>

      <BridgePanel />

      <HazardPanel hazardFilter={filters.hazard} />

      <EventStream events={filteredEvents} />

      <CapitalInterpretation />
    </motion.div>
  );
}
