import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { scenarioMetrics, assetData } from '../data/mockData';

function StatCard({ label, value, sub, accent = false, delay = 0 }: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2, boxShadow: '0 16px 36px -8px rgba(0,0,0,0.09)', transition: { duration: 0.18 } }}
      className="bg-white rounded-2xl border border-gray-100 p-6 cursor-default"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
    >
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-3">{label}</p>
      <p className={`text-3xl font-bold tracking-tight tabular-nums ${accent ? 'text-emerald-500' : 'text-gray-900'}`}>{value}</p>
      {sub && <p className="text-[11px] text-gray-400 mt-1.5">{sub}</p>}
    </motion.div>
  );
}

function HoldingRow({ label, value, delta, positive, delay = 0 }: {
  label: string; value: string; delta?: string; positive?: boolean; delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -6 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.3, delay, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0"
    >
      <span className="text-[12px] text-gray-600 font-medium">{label}</span>
      <div className="flex items-center gap-3">
        {delta && (
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${positive ? 'text-emerald-700 bg-emerald-50' : 'text-gray-500 bg-gray-50'}`}>
            {delta}
          </span>
        )}
        <span className="text-[13px] font-bold text-gray-900 tabular-nums">{value}</span>
      </div>
    </motion.div>
  );
}

export default function PortfolioView() {
  const { scenario } = useDashboard();
  const m = scenarioMetrics[scenario];
  const isHomnox = scenario === 'homnox';

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Portfolio Summary</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Asset-level capital structure and hold performance</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Acquisition Price" value={`$${assetData.acquisitionPrice}M`} sub="Purchase basis" delay={0} />
        <StatCard label="Exit Value" value={`$${m.exitValue}M`} sub={`${isHomnox ? '+' : ''}${(m.exitValue - assetData.acquisitionPrice).toFixed(0)}M appreciation`} accent={isHomnox} delay={0.05} />
        <StatCard label="MOIC" value={`${m.moic}×`} sub="Multiple on invested capital" accent={isHomnox} delay={0.1} />
        <StatCard label="Value Creation" value={`$${m.valueCreation}M`} sub="Net value add" accent={isHomnox} delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 p-6" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-2 h-2 rounded-full bg-gray-800" />
            <h3 className="text-[13px] font-semibold text-gray-900">Capital Structure</h3>
          </div>
          <HoldingRow label="Acquisition Price" value={`$${assetData.acquisitionPrice}M`} delay={0} />
          <HoldingRow label="Capital Expenditure" value={`$${m.capex}M`} delta={isHomnox ? `-$${(scenarioMetrics.traditional.capex - m.capex).toFixed(1)}M` : undefined} positive={isHomnox} delay={0.03} />
          <HoldingRow label="Exit Value" value={`$${m.exitValue}M`} delta={isHomnox ? `+$${(m.exitValue - scenarioMetrics.traditional.exitValue).toFixed(0)}M` : undefined} positive={isHomnox} delay={0.06} />
          <HoldingRow label="Gross Profit" value={`$${(m.exitValue - assetData.acquisitionPrice - m.capex).toFixed(1)}M`} delay={0.09} />
          <HoldingRow label="MOIC" value={`${m.moic}×`} delta={isHomnox ? `+${(m.moic - scenarioMetrics.traditional.moic).toFixed(2)}×` : undefined} positive={isHomnox} delay={0.12} />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <h3 className="text-[13px] font-semibold text-gray-900">Operating Performance</h3>
          </div>
          <HoldingRow label="Current NOI" value={`$${assetData.currentNOI}M`} delay={0} />
          <HoldingRow label="Stabilized NOI" value={`$${m.noiStabilized}M`} delta={isHomnox ? `+$${(m.noiStabilized - scenarioMetrics.traditional.noiStabilized).toFixed(1)}M` : undefined} positive={isHomnox} delay={0.03} />
          <HoldingRow label="Stabilized Occupancy" value={`${m.stabilizedOccupancy}%`} delta={isHomnox ? `+${m.stabilizedOccupancy - scenarioMetrics.traditional.stabilizedOccupancy}%` : undefined} positive={isHomnox} delay={0.06} />
          <HoldingRow label="Time to Stabilize" value={`${m.timeToStabilize} mo`} delta={isHomnox ? `-${scenarioMetrics.traditional.timeToStabilize - m.timeToStabilize} mo` : undefined} positive={isHomnox} delay={0.09} />
          <HoldingRow label="Unlevered IRR" value={`${m.irr}%`} delta={isHomnox ? `+${(m.irr - scenarioMetrics.traditional.irr).toFixed(1)}%` : undefined} positive={isHomnox} delay={0.12} />
        </div>
      </div>

      <div className="bg-gray-950 rounded-2xl p-6 relative overflow-hidden" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        <div className="absolute inset-0 opacity-50" style={{ background: 'radial-gradient(ellipse at 80% 50%, rgba(16,185,129,0.08) 0%, transparent 60%)' }} />
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Asset Summary</p>
            <p className="text-base font-bold text-white">{assetData.name}</p>
            <p className="text-[12px] text-gray-500 mt-0.5">{assetData.type} · {assetData.region} · {assetData.size.toLocaleString()} sqft · {assetData.yearBuilt} vintage</p>
          </div>
          <div className="flex items-center gap-6 flex-wrap">
            {[
              { label: 'IRR', value: `${m.irr}%` },
              { label: 'MOIC', value: `${m.moic}×` },
              { label: 'Value Creation', value: `$${m.valueCreation}M` },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className={`text-xl font-bold tabular-nums ${isHomnox ? 'text-emerald-400' : 'text-white'}`}>{s.value}</p>
                <p className="text-[10px] text-gray-600 uppercase tracking-wider mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
