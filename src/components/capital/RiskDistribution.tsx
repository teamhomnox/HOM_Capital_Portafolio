import { PieChart, ShieldCheck } from 'lucide-react';
import { AllocationRow, AllocationSummary } from '../../lib/capitalAllocation';

type Props = {
  rows: AllocationRow[];
  summary: AllocationSummary;
};

function groupPct<K extends string>(
  rows: AllocationRow[],
  key: (r: AllocationRow) => K
): { label: K; pct: number }[] {
  const total = rows.reduce((a, r) => a + r.capital, 0) || 1;
  const map = new Map<K, number>();
  rows.forEach((r) => {
    const k = key(r);
    map.set(k, (map.get(k) || 0) + r.capital);
  });
  return [...map.entries()]
    .map(([label, cap]) => ({ label, pct: (cap / total) * 100 }))
    .sort((a, b) => b.pct - a.pct);
}

function Bar({ label, pct, accent }: { label: string; pct: number; accent?: 'neutral' | 'emerald' | 'amber' | 'rose' }) {
  const colorMap: Record<string, string> = {
    neutral: 'bg-gray-900',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
  };
  const color = colorMap[accent || 'neutral'];
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] text-gray-700">{label}</span>
        <span className="text-[11px] font-semibold tabular-nums text-gray-900">{pct.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-3">{title}</p>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

export default function RiskDistribution({ rows, summary }: Props) {
  const byGeo = groupPct(rows, (r) => r.asset.region);
  const byType = groupPct(rows, (r) => r.asset.type);
  const totalCapital = rows.reduce((a, r) => a + r.capital, 0) || 1;
  const lowRisk = (rows.filter((r) => r.riskScore <= 30).reduce((a, r) => a + r.capital, 0) / totalCapital) * 100;
  const medRisk = (rows.filter((r) => r.riskScore > 30 && r.riskScore <= 45).reduce((a, r) => a + r.capital, 0) / totalCapital) * 100;
  const highRisk = (rows.filter((r) => r.riskScore > 45).reduce((a, r) => a + r.capital, 0) / totalCapital) * 100;
  const debtPct = rows.reduce((a, r) => a + (r.asset.debtRatio / 100) * r.capital, 0) / totalCapital * 100;
  const equityPct = 100 - debtPct;

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-6"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <PieChart className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Risk Distribution</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <Panel title="By Geography">
          {byGeo.map((g) => (
            <Bar key={g.label} label={g.label} pct={g.pct} />
          ))}
        </Panel>
        <Panel title="By Asset Type">
          {byType.map((t) => (
            <Bar key={t.label} label={t.label} pct={t.pct} />
          ))}
        </Panel>
        <Panel title="Risk Buckets">
          <Bar label="Low (≤30)" pct={lowRisk} accent="emerald" />
          <Bar label="Medium (31–45)" pct={medRisk} accent="amber" />
          <Bar label="High (>45)" pct={highRisk} accent="rose" />
        </Panel>
        <Panel title="Debt vs Equity">
          <Bar label="Debt" pct={debtPct} accent="neutral" />
          <Bar label="Equity" pct={equityPct} accent="emerald" />
        </Panel>
      </div>

      <div className="mt-6 pt-5 border-t border-gray-50 bg-emerald-50/40 -mx-6 -mb-6 px-6 py-4 rounded-b-2xl">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-emerald-800 uppercase tracking-[0.14em]">
            Homnox Risk Compression
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-[10px] text-emerald-700/80 mb-1">High-Risk Exposure</p>
            <p className="text-sm font-bold tabular-nums text-emerald-800">
              {summary.highRiskPctBase.toFixed(0)}% → {summary.highRiskPctHomnox.toFixed(0)}%
            </p>
          </div>
          <div>
            <p className="text-[10px] text-emerald-700/80 mb-1">Stabilized Assets</p>
            <p className="text-sm font-bold tabular-nums text-emerald-800">
              {summary.stabilizedPctBase.toFixed(0)}% → {summary.stabilizedPctHomnox.toFixed(0)}%
            </p>
          </div>
          <div>
            <p className="text-[10px] text-emerald-700/80 mb-1">Portfolio Loss</p>
            <p className="text-sm font-bold tabular-nums text-emerald-800">
              −{Math.max(0, summary.lossReductionPct).toFixed(0)}%
            </p>
          </div>
          <div>
            <p className="text-[10px] text-emerald-700/80 mb-1">Blended IRR</p>
            <p className="text-sm font-bold tabular-nums text-emerald-800">
              +{summary.irrUpliftPct.toFixed(1)}pp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
