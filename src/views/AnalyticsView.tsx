import Charts from '../components/Charts';
import { useDashboard } from '../context/DashboardContext';
import { scenarioMetrics, elTrajectoryData, noiRecoveryData } from '../data/mockData';
import { motion, AnimatePresence } from 'framer-motion';

function DeltaRow({ label, traditional, homnox, unit = '', invert = false }: {
  label: string; traditional: number; homnox: number; unit?: string; invert?: boolean;
}) {
  const { scenario } = useDashboard();
  const isHomnox = scenario === 'homnox';
  const active = isHomnox ? homnox : traditional;
  const delta = homnox - traditional;
  const isPositive = invert ? delta < 0 : delta > 0;
  const displayDelta = invert
    ? (delta < 0 ? `−${Math.abs(delta).toFixed(1)}` : `+${delta.toFixed(1)}`)
    : (delta > 0 ? `+${delta.toFixed(1)}` : `${delta.toFixed(1)}`);

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <span className="text-[12px] text-gray-500 font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <AnimatePresence mode="wait">
          <motion.span
            key={`${scenario}-${label}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className={`text-[13px] font-bold tabular-nums ${isHomnox ? 'text-emerald-600' : 'text-gray-800'}`}
          >
            {active}{unit}
          </motion.span>
        </AnimatePresence>
        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
          isPositive ? 'text-emerald-700 bg-emerald-50' : 'text-red-600 bg-red-50'
        }`}>
          {displayDelta}{unit}
        </span>
      </div>
    </div>
  );
}

export default function AnalyticsView() {
  const { scenario } = useDashboard();
  const m = scenarioMetrics[scenario];
  const t = scenarioMetrics.traditional;
  const h = scenarioMetrics.homnox;
  const isHomnox = scenario === 'homnox';

  const elAtEnd = isHomnox
    ? elTrajectoryData[elTrajectoryData.length - 1].homnox
    : elTrajectoryData[elTrajectoryData.length - 1].traditional;

  const noiAtEnd = isHomnox
    ? noiRecoveryData[noiRecoveryData.length - 1].homnox
    : noiRecoveryData[noiRecoveryData.length - 1].traditional;

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Performance Analytics</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Trajectory comparison and outcome metrics by scenario</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'IRR', value: `${m.irr}%`, accent: isHomnox },
          { label: 'NOI Stabilized', value: `$${m.noiStabilized}M`, accent: isHomnox },
          { label: 'Expected Loss (End)', value: `$${elAtEnd}M`, accent: false },
          { label: 'NOI Recovery (End)', value: `$${noiAtEnd}M`, accent: isHomnox },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-3">{card.label}</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={`${scenario}-${card.label}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className={`text-3xl font-bold tracking-tight tabular-nums ${card.accent ? 'text-emerald-500' : 'text-gray-900'}`}
              >
                {card.value}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      <Charts />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 p-6" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <h3 className="text-[13px] font-semibold text-gray-900">Return Metrics</h3>
          </div>
          <DeltaRow label="Unlevered IRR" traditional={t.irr} homnox={h.irr} unit="%" />
          <DeltaRow label="MOIC" traditional={t.moic} homnox={h.moic} unit="×" />
          <DeltaRow label="Exit Value" traditional={t.exitValue} homnox={h.exitValue} unit="M" />
          <DeltaRow label="Value Creation" traditional={t.valueCreation} homnox={h.valueCreation} unit="M" />
          <DeltaRow label="NOI Stabilized" traditional={t.noiStabilized} homnox={h.noiStabilized} unit="M" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-2 h-2 rounded-full bg-gray-800" />
            <h3 className="text-[13px] font-semibold text-gray-900">Execution Metrics</h3>
          </div>
          <DeltaRow label="Time to Stabilize" traditional={t.timeToStabilize} homnox={h.timeToStabilize} unit=" mo" invert />
          <DeltaRow label="Expected Loss" traditional={t.expectedLoss} homnox={h.expectedLoss} unit="M" invert />
          <DeltaRow label="Capital Expenditure" traditional={t.capex} homnox={h.capex} unit="M" invert />
          <DeltaRow label="Stabilized Occupancy" traditional={t.stabilizedOccupancy} homnox={h.stabilizedOccupancy} unit="%" />
          <DeltaRow label="Resilience Score" traditional={t.resilienceScore} homnox={h.resilienceScore} unit=" / 100" />
        </div>
      </div>
    </div>
  );
}
