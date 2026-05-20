import SystemIntelligence from '../components/SystemIntelligence';
import StressTest from '../components/StressTest';
import { useDashboard } from '../context/DashboardContext';
import { scenarioMetrics } from '../data/mockData';
import { motion, AnimatePresence } from 'framer-motion';

function RiskGauge({ label, value, max, isGreen, delay = 0 }: {
  label: string; value: number; max: number; isGreen?: boolean; delay?: number;
}) {
  const pct = Math.min(100, (value / max) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-gray-500 font-medium">{label}</span>
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`text-[12px] font-bold tabular-nums ${isGreen ? 'text-emerald-600' : 'text-gray-800'}`}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          key={value}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={`h-full rounded-full ${isGreen ? 'bg-emerald-400' : 'bg-gray-400'}`}
        />
      </div>
    </motion.div>
  );
}

export default function RiskView() {
  const { scenario } = useDashboard();
  const m = scenarioMetrics[scenario];
  const t = scenarioMetrics.traditional;
  const isHomnox = scenario === 'homnox';

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Risk Intelligence</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Underwriting engine, stress testing, and credit risk metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Expected Loss', value: `$${m.expectedLoss}M`, accent: isHomnox, delta: isHomnox ? `-$${(t.expectedLoss - m.expectedLoss).toFixed(1)}M` : undefined },
          { label: 'Prob. of Default', value: `${m.pd}%`, accent: isHomnox, delta: isHomnox ? `-${(t.pd - m.pd).toFixed(1)}%` : undefined },
          { label: 'Loss Given Default', value: `${m.lgd}%`, accent: isHomnox, delta: isHomnox ? `-${t.lgd - m.lgd}%` : undefined },
          { label: 'Resilience Score', value: `${m.resilienceScore}`, accent: isHomnox && m.resilienceScore > 80, delta: isHomnox ? `+${m.resilienceScore - t.resilienceScore}` : undefined },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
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
            {card.delta && (
              <motion.span
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="inline-block mt-2 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full"
              >
                {card.delta} vs Traditional
              </motion.span>
            )}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-gray-800" />
            <h3 className="text-[13px] font-semibold text-gray-900">Credit Risk Gauges</h3>
          </div>
          <RiskGauge label="Probability of Default" value={m.pd} max={10} isGreen={isHomnox} delay={0} />
          <RiskGauge label="Loss Given Default" value={m.lgd} max={50} isGreen={isHomnox} delay={0.04} />
          <RiskGauge label="Loan-to-Value" value={m.ltv} max={100} isGreen={isHomnox} delay={0.08} />
          <RiskGauge label="Resilience Score" value={m.resilienceScore} max={100} isGreen={isHomnox && m.resilienceScore > 80} delay={0.12} />
          {isHomnox && (
            <RiskGauge label="Telemetry Confidence" value={m.telemetryConfidence} max={100} isGreen delay={0.16} />
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <h3 className="text-[13px] font-semibold text-gray-900">Risk Factor Breakdown</h3>
          </div>
          <div className="space-y-0">
            {[
              { label: 'Carbon Penalty', value: `$${m.carbonPenalty}M / yr`, delta: isHomnox ? `-$${(t.carbonPenalty - m.carbonPenalty).toFixed(1)}M` : null },
              { label: 'Insurance Cost', value: `$${m.insuranceCost}M / yr`, delta: isHomnox ? `-$${(t.insuranceCost - m.insuranceCost).toFixed(1)}M` : null },
              { label: 'Exposure at Default', value: `$${m.ead}M`, delta: isHomnox ? `-$${t.ead - m.ead}M` : null },
              { label: 'Probability of Default', value: `${m.pd}%`, delta: isHomnox ? `-${(t.pd - m.pd).toFixed(1)}%` : null },
              { label: 'Loss Given Default', value: `${m.lgd}%`, delta: isHomnox ? `-${t.lgd - m.lgd}%` : null },
              { label: 'Loan-to-Value', value: `${m.ltv}%`, delta: isHomnox ? `-${t.ltv - m.ltv}pts` : null },
            ].map((row, i) => (
              <motion.div
                key={row.label}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
                className="flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0"
              >
                <span className="text-[12px] text-gray-600 font-medium">{row.label}</span>
                <div className="flex items-center gap-3">
                  {row.delta && (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      {row.delta}
                    </span>
                  )}
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`${scenario}-${row.label}`}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`text-[13px] font-bold tabular-nums ${isHomnox ? 'text-emerald-600' : 'text-gray-800'}`}
                    >
                      {row.value}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <SystemIntelligence scenario={scenario} />

      <StressTest />
    </div>
  );
}
