import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { scenarioMetrics } from '../data/mockData';

const sliders = [
  { key: 'interestRate', label: 'Interest Rate Shock', min: 0, max: 500, step: 25, unit: 'bps' },
  { key: 'capRate', label: 'Cap Rate Expansion', min: 0, max: 200, step: 10, unit: 'bps' },
  { key: 'constructionDelay', label: 'Construction Delay', min: 0, max: 12, step: 1, unit: 'mo' },
  { key: 'insuranceIncrease', label: 'Insurance Increase', min: 0, max: 100, step: 5, unit: '%' },
  { key: 'disasterSeverity', label: 'Disaster Severity', min: 0, max: 100, step: 10, unit: '%' },
];

const defaults: Record<string, number> = {
  interestRate: 0, capRate: 0, constructionDelay: 0, insuranceIncrease: 0, disasterSeverity: 0,
};

export default function StressTest() {
  const { scenario } = useDashboard();
  const m = scenarioMetrics[scenario];
  const isHomnox = scenario === 'homnox';
  const [values, setValues] = useState(defaults);

  const outputs = useMemo(() => {
    const stress =
      values.interestRate * 0.004 +
      values.capRate * 0.008 +
      values.constructionDelay * 0.3 +
      values.insuranceIncrease * 0.02 +
      values.disasterSeverity * 0.03;

    const irrFloor = isHomnox ? 8.0 : 5.1;
    const elCeiling = isHomnox ? 18 : 22;
    const irrMultiplier = isHomnox ? 0.6 : 0.8;
    const elMultiplier = isHomnox ? 0.65 : 0.9;
    const ltvMultiplier = isHomnox ? 0.45 : 0.6;

    const irr = Math.max(irrFloor, m.irr - stress * irrMultiplier).toFixed(1);
    const el = Math.min(elCeiling, m.expectedLoss + stress * elMultiplier).toFixed(1);
    const ltv = Math.min(95, m.ltv + stress * ltvMultiplier).toFixed(0);
    const ltvBreach = Number(ltv) > 75;
    return { irr, el, ltv, ltvBreach, stress };
  }, [values, m, isHomnox]);

  const isStressed = Object.values(values).some((v) => v > 0);
  const stressLevel = Math.min(100, (outputs.stress / 15) * 100);

  return (
    <section>
      <div className="flex items-center justify-between mb-7 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-px h-6 bg-emerald-500 shrink-0" />
          <div>
            <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Stress Test Panel</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Model macro shocks against{' '}
              <span className={isHomnox ? 'text-emerald-600 font-semibold' : 'text-gray-600 font-semibold'}>
                {isHomnox ? 'Homnox' : 'Traditional'} scenario
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
            isHomnox ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-gray-50 text-gray-500 border-gray-100'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${isHomnox ? 'bg-emerald-500' : 'bg-gray-400'}`} />
            Base: {isHomnox ? 'Homnox' : 'Traditional'}
          </div>
          <AnimatePresence>
            {isStressed && (
              <motion.div
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-[11px] text-amber-600 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-full font-medium"
              >
                <AlertTriangle size={11} />
                Stress Active
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div
          className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          {isStressed && (
            <div className="mb-6 flex items-center gap-3">
              <span className="text-[11px] text-gray-500 font-medium shrink-0">Stress intensity</span>
              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: stressLevel > 70 ? '#ef4444' : stressLevel > 40 ? '#f59e0b' : '#10b981',
                  }}
                  animate={{ width: `${stressLevel}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <span className={`text-[11px] font-bold tabular-nums shrink-0 ${
                stressLevel > 70 ? 'text-red-500' : stressLevel > 40 ? 'text-amber-500' : 'text-emerald-600'
              }`}>
                {stressLevel.toFixed(0)}%
              </span>
            </div>
          )}

          <div className="space-y-7">
            {sliders.map((s) => {
              const pct = ((values[s.key] - s.min) / (s.max - s.min)) * 100;
              return (
                <div key={s.key}>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[12px] text-gray-700 font-medium">{s.label}</span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={values[s.key]}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-[13px] font-bold tabular-nums ${
                          values[s.key] > 0 ? 'text-amber-600' : 'text-gray-400'
                        }`}
                      >
                        {values[s.key]} <span className="text-[11px] font-normal text-gray-400">{s.unit}</span>
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="relative h-1.5 bg-gray-100 rounded-full">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full transition-all duration-150"
                      style={{
                        width: `${pct}%`,
                        background: pct > 70 ? '#ef4444' : pct > 40 ? '#f59e0b' : pct > 0 ? '#10b981' : 'transparent',
                      }}
                    />
                    <input
                      type="range"
                      min={s.min}
                      max={s.max}
                      step={s.step}
                      value={values[s.key]}
                      onChange={(e) => setValues((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))}
                      className="absolute inset-0 w-full opacity-0 cursor-pointer h-6 -top-2"
                    />
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-gray-200 rounded-full shadow-sm transition-all duration-150 pointer-events-none"
                      style={{ left: `calc(${pct}% - 8px)` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {[
            {
              label: 'Stressed IRR',
              value: `${outputs.irr}%`,
              subLabel: `Base: ${m.irr}%`,
              isRed: Number(outputs.irr) < 10,
              isGreen: Number(outputs.irr) >= 13,
            },
            {
              label: 'Expected Loss',
              value: `$${outputs.el}M`,
              subLabel: `Base: $${m.expectedLoss}M`,
              isRed: Number(outputs.el) > 10,
              isGreen: Number(outputs.el) < 6,
            },
          ].map((card) => (
            <div
              key={card.label}
              className={`bg-white rounded-2xl border p-6 transition-all duration-300 ${
                card.isRed ? 'border-red-100' : 'border-gray-100'
              }`}
              style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em]">{card.label}</p>
                <span className="text-[10px] text-gray-400">{card.subLabel}</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={card.value}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className={`text-4xl font-bold tracking-tight tabular-nums ${
                    card.isRed ? 'text-red-500' : card.isGreen ? 'text-emerald-500' : 'text-gray-900'
                  }`}
                >
                  {card.value}
                </motion.p>
              </AnimatePresence>
            </div>
          ))}

          <div className={`rounded-2xl border p-6 transition-all duration-300 ${
            outputs.ltvBreach ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100'
          }`} style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em]">LTV</p>
              <AnimatePresence>
                {outputs.ltvBreach && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full"
                  >
                    <AlertTriangle size={9} />
                    Breach
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={outputs.ltv}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className={`text-4xl font-bold tracking-tight tabular-nums ${outputs.ltvBreach ? 'text-red-600' : 'text-gray-900'}`}
              >
                {outputs.ltv}%
              </motion.p>
            </AnimatePresence>
            {outputs.ltvBreach && (
              <p className="text-[11px] text-red-400 mt-2 font-medium">Covenant threshold: 75%</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
