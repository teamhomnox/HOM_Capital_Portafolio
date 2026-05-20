import { useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Scenario, scenarioMetrics } from '../data/mockData';

interface Props {
  scenario: Scenario;
}

function MetricRow({
  label,
  value,
  isGreen,
  showBar,
  barValue,
  delay = 0,
}: {
  label: string;
  value: string;
  isGreen?: boolean;
  showBar?: boolean;
  barValue?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -6 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.3, delay, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0"
    >
      <span className="text-[12px] text-gray-500 font-medium min-w-0 truncate pr-4">{label}</span>
      <div className="flex items-center gap-3 shrink-0">
        {showBar && barValue !== undefined && (
          <div className="w-14 h-1 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              key={`${value}-bar`}
              className={`h-full rounded-full ${isGreen ? 'bg-emerald-400' : 'bg-gray-300'}`}
              initial={{ width: 0 }}
              animate={inView ? { width: `${barValue}%` } : {}}
              transition={{ duration: 0.6, delay: delay + 0.1, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            className={`text-[13px] font-bold tabular-nums ${isGreen ? 'text-emerald-600' : 'text-gray-800'}`}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function SectionLabel({ color, title }: { color: string; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      <div className={`w-2 h-2 rounded-full shrink-0 ${color}`} />
      <h3 className="text-[13px] font-semibold text-gray-900 tracking-tight">{title}</h3>
    </div>
  );
}

export default function SystemIntelligence({ scenario }: Props) {
  const m = scenarioMetrics[scenario];
  const isHomnox = scenario === 'homnox';

  return (
    <section className="h-full">
      <div className="flex items-center gap-3 mb-7">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">System Intelligence</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Risk engine & capital performance</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div
          whileHover={{ boxShadow: '0 12px 32px -8px rgba(0,0,0,0.08)', transition: { duration: 0.2 } }}
          className="bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <SectionLabel color="bg-gray-800" title="Underwriting & Risk Engine" />
          <MetricRow label="Probability of Default (PD)" value={`${m.pd}%`} isGreen={isHomnox} showBar barValue={m.pd * 4} delay={0} />
          <MetricRow label="Loss Given Default (LGD)" value={`${m.lgd}%`} isGreen={isHomnox} showBar barValue={m.lgd} delay={0.03} />
          <MetricRow label="Exposure at Default (EAD)" value={`$${m.ead}M`} delay={0.06} />
          <MetricRow label="Loan-to-Value (LTV)" value={`${m.ltv}%`} isGreen={isHomnox} showBar barValue={m.ltv} delay={0.09} />
          <MetricRow label="Carbon Penalty" value={`$${m.carbonPenalty}M / yr`} isGreen={isHomnox} delay={0.12} />
          <MetricRow label="Insurance Cost" value={`$${m.insuranceCost}M / yr`} isGreen={isHomnox} delay={0.15} />
          <MetricRow
            label="Resilience Score"
            value={`${m.resilienceScore} / 100`}
            isGreen={isHomnox && m.resilienceScore > 80}
            showBar
            barValue={m.resilienceScore}
            delay={0.18}
          />
          <MetricRow
            label="Telemetry Confidence"
            value={isHomnox ? `${m.telemetryConfidence}%` : '—'}
            isGreen={isHomnox}
            showBar={isHomnox}
            barValue={isHomnox ? m.telemetryConfidence : 0}
            delay={0.21}
          />
        </motion.div>

        <motion.div
          whileHover={{ boxShadow: '0 12px 32px -8px rgba(0,0,0,0.08)', transition: { duration: 0.2 } }}
          className="bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <SectionLabel color="bg-emerald-500" title="Capital Performance" />
          <MetricRow label="Capital Expenditure" value={`$${m.capex}M`} isGreen={isHomnox} delay={0} />
          <MetricRow label="Exit Value" value={`$${m.exitValue}M`} isGreen={isHomnox} delay={0.03} />
          <MetricRow label="MOIC" value={`${m.moic}x`} isGreen={isHomnox} delay={0.06} />
          <MetricRow
            label="Stabilized Occupancy"
            value={`${m.stabilizedOccupancy}%`}
            isGreen={isHomnox}
            showBar
            barValue={m.stabilizedOccupancy}
            delay={0.09}
          />
          <MetricRow label="Value Creation" value={`$${m.valueCreation}M`} isGreen={isHomnox} delay={0.12} />

          <div className="mt-6 pt-5 border-t border-gray-50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Value Creation Bridge</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={m.valueCreation}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`text-sm font-bold ${isHomnox ? 'text-emerald-600' : 'text-gray-700'}`}
                >
                  ${m.valueCreation}M
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="relative w-full bg-gray-50 rounded-full h-2.5 overflow-hidden">
              <motion.div
                key={`${scenario}-bridge`}
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ background: isHomnox ? 'linear-gradient(90deg, #34d399, #10b981)' : '#d1d5db' }}
                initial={{ width: '0%' }}
                animate={{ width: `${(m.valueCreation / 60) * 100}%` }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[10px] text-gray-300">$0</span>
              <span className="text-[10px] text-gray-300">$60M target</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
