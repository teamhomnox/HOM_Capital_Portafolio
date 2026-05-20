import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Repeat, Clock, TrendingUp, Banknote } from 'lucide-react';
import { assetData, scenarioMetrics } from '../data/mockData';

function Control({ label, value, onChange, min, max, step, unit, formatted }: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  unit: string;
  formatted?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] text-gray-700 font-medium">{label}</span>
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[13px] font-bold tabular-nums text-emerald-600"
          >
            {formatted ?? value}
            <span className="text-[11px] font-normal text-gray-400 ml-0.5">{unit}</span>
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="relative h-1.5 bg-gray-100 rounded-full">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-emerald-500 transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-6 -top-2"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-emerald-500 rounded-full shadow-sm pointer-events-none"
          style={{ left: `calc(${pct}% - 8px)` }}
        />
      </div>
    </div>
  );
}

function TimelineRow({
  label,
  months,
  total,
  color,
  tone,
}: {
  label: string;
  months: number;
  total: number;
  color: string;
  tone: 'default' | 'accent';
}) {
  const pct = Math.min(100, (months / total) * 100);
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${tone === 'accent' ? 'bg-emerald-500' : 'bg-gray-400'}`} />
          <span className="text-[11px] font-semibold text-gray-700 uppercase tracking-[0.1em]">{label}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.span
            key={months}
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-[12px] font-bold tabular-nums ${tone === 'accent' ? 'text-emerald-600' : 'text-gray-700'}`}
          >
            {months} mo
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="relative h-2 bg-gray-50 rounded-full overflow-hidden">
        <motion.div
          className={`absolute inset-y-0 left-0 rounded-full ${color}`}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}

export default function CapitalVelocity() {
  const tradMonths = scenarioMetrics.traditional.timeToStabilize;
  const homnoxMonths = scenarioMetrics.homnox.timeToStabilize;
  const baseCapital = assetData.acquisitionPrice + scenarioMetrics.homnox.capex;

  const [holdYears, setHoldYears] = useState(5);
  const [rate, setRate] = useState(7.0);
  const [stabSpeed, setStabSpeed] = useState(100);
  const [projectDuration, setProjectDuration] = useState(tradMonths);

  const v = useMemo(() => {
    const tradStab = projectDuration;
    const homnoxStab = Math.max(2, Math.round((homnoxMonths * stabSpeed) / 100));
    const monthsSaved = Math.max(0, tradStab - homnoxStab);

    const interestMonthly = (baseCapital * (rate / 100)) / 12;
    const interestSaved = interestMonthly * monthsSaved;

    const totalHoldMonths = holdYears * 12;
    const tradCycles = totalHoldMonths / (tradStab + 6);
    const homnoxCycles = totalHoldMonths / (homnoxStab + 6);
    const extraCycles = homnoxCycles - tradCycles;

    const recyclingRate = homnoxCycles / tradCycles;

    const irrUplift =
      scenarioMetrics.homnox.irr -
      scenarioMetrics.traditional.irr +
      (monthsSaved - (tradMonths - homnoxMonths)) * 0.08;

    return {
      tradStab,
      homnoxStab,
      monthsSaved,
      interestSaved,
      tradCycles,
      homnoxCycles,
      extraCycles,
      recyclingRate,
      irrUplift,
    };
  }, [holdYears, rate, stabSpeed, projectDuration, baseCapital]);

  const timelineMax = Math.max(v.tradStab, 36);
  const cycleCount = Math.max(1, Math.round(v.homnoxCycles));
  const tradCycleCount = Math.max(1, Math.round(v.tradCycles));

  return (
    <section>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Capital Velocity</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">How faster execution changes capital recycling</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div
          className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
            <div>
              <p className="text-[11px] text-gray-500 font-medium flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-gray-400" strokeWidth={2} />
                Stabilization Timeline
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">Side-by-side path from acquisition to stabilized NOI</p>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-100 bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {v.monthsSaved} months saved
            </div>
          </div>

          <div className="space-y-5">
            <TimelineRow
              label="Traditional"
              months={v.tradStab}
              total={timelineMax}
              color="bg-gray-400"
              tone="default"
            />
            <TimelineRow
              label="Homnox"
              months={v.homnoxStab}
              total={timelineMax}
              color="bg-emerald-500"
              tone="accent"
            />
          </div>

          <div className="mt-6 pt-5 border-t border-gray-50">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] flex items-center gap-1.5">
                <Repeat className="w-3 h-3" strokeWidth={2} />
                Capital Recycling over {holdYears}-Year Hold
              </p>
              <span className="text-[10px] text-gray-400">
                {v.recyclingRate.toFixed(2)}x velocity
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.1em]">Traditional</span>
                  <span className="text-[11px] tabular-nums text-gray-500">{v.tradCycles.toFixed(2)} cycles</span>
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: tradCycleCount }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scaleY: 0.4 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      transition={{ delay: i * 0.04, duration: 0.3 }}
                      className="h-6 flex-1 rounded-sm bg-gray-200 origin-bottom"
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-[0.1em]">Homnox</span>
                  <span className="text-[11px] tabular-nums text-emerald-600 font-semibold">{v.homnoxCycles.toFixed(2)} cycles</span>
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: cycleCount }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scaleY: 0.4 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      transition={{ delay: i * 0.04, duration: 0.3 }}
                      className="h-6 flex-1 rounded-sm bg-emerald-500 origin-bottom"
                    />
                  ))}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-gray-400 mt-4">
              Each block represents one full acquire → stabilize → exit cycle of ${baseCapital.toFixed(0)}M invested capital.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-gray-50">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-4">Scenario Controls</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Control
                label="Project Duration (traditional)"
                value={projectDuration}
                onChange={setProjectDuration}
                min={12}
                max={48}
                step={1}
                unit="mo"
              />
              <Control
                label="Stabilization Speed (Homnox)"
                value={stabSpeed}
                onChange={setStabSpeed}
                min={50}
                max={200}
                step={5}
                unit="%"
              />
              <Control
                label="Rate Environment"
                value={rate}
                onChange={setRate}
                min={3}
                max={12}
                step={0.25}
                unit="%"
                formatted={rate.toFixed(2)}
              />
              <Control
                label="Hold Period"
                value={holdYears}
                onChange={setHoldYears}
                min={3}
                max={10}
                step={1}
                unit="yrs"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div
            className="bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em]">Velocity Summary</p>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2} />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">Months Saved</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={v.monthsSaved}
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-2xl font-bold tracking-tight tabular-nums text-gray-900"
                  >
                    {v.monthsSaved}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">IRR Uplift</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={v.irrUplift.toFixed(1)}
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-2xl font-bold tracking-tight tabular-nums text-emerald-600"
                  >
                    +{v.irrUplift.toFixed(1)}%
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">Interest Saved</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={v.interestSaved.toFixed(2)}
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[15px] font-bold tabular-nums text-gray-900"
                  >
                    ${v.interestSaved.toFixed(2)}M
                  </motion.p>
                </AnimatePresence>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">Extra Cycles</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={v.extraCycles.toFixed(2)}
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[15px] font-bold tabular-nums text-emerald-600"
                  >
                    +{v.extraCycles.toFixed(2)}x
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div
            className="bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em]">Capital Efficiency</p>
              <Banknote className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-50">
              <span className="text-[12px] text-gray-500 font-medium">Capital Deployed</span>
              <span className="text-[13px] font-bold tabular-nums text-gray-900">${baseCapital.toFixed(0)}M</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-50">
              <span className="text-[12px] text-gray-500 font-medium">Recycling Rate</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={v.recyclingRate.toFixed(2)}
                  initial={{ opacity: 0, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[13px] font-bold tabular-nums text-emerald-600"
                >
                  {v.recyclingRate.toFixed(2)}x
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-50">
              <span className="text-[12px] text-gray-500 font-medium">Traditional Cycles</span>
              <span className="text-[13px] font-bold tabular-nums text-gray-700">{v.tradCycles.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[12px] text-gray-500 font-medium">Homnox Cycles</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={v.homnoxCycles.toFixed(2)}
                  initial={{ opacity: 0, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[13px] font-bold tabular-nums text-emerald-600"
                >
                  {v.homnoxCycles.toFixed(2)}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <div
            className="bg-gray-950 rounded-2xl p-6 relative overflow-hidden"
            style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
          >
            <div
              className="absolute inset-0 opacity-60"
              style={{ background: 'radial-gradient(ellipse at 80% 0%, rgba(16,185,129,0.08) 0%, transparent 70%)' }}
            />
            <div className="relative z-10">
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.15em] mb-3">Time-Value of Velocity</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={(v.interestSaved + v.extraCycles * baseCapital * 0.08).toFixed(1)}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-3xl font-bold tracking-tight tabular-nums text-emerald-400"
                >
                  ${(v.interestSaved + v.extraCycles * baseCapital * 0.08).toFixed(1)}M
                </motion.p>
              </AnimatePresence>
              <p className="text-[11px] text-gray-500 mt-1.5">
                Interest avoided plus incremental value from {v.extraCycles.toFixed(2)} extra redeployments.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
