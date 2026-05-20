import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { assetData, scenarioMetrics } from '../data/mockData';
import { useDashboard } from '../context/DashboardContext';

const EQUITY_COST = 10.5;
const MEZZ_RATE = 11.25;

function Slider({ label, value, onChange, min, max, step, unit, formatted }: {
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
  const isActive = value !== (min + max) / 2;

  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[12px] text-gray-700 font-medium">{label}</span>
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-[13px] font-bold tabular-nums ${isActive ? 'text-emerald-600' : 'text-gray-700'}`}
          >
            {formatted ?? value}
            <span className="text-[11px] font-normal text-gray-400 ml-0.5">{unit}</span>
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="relative h-1.5 bg-gray-100 rounded-full">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-150 bg-emerald-500"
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
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-emerald-500 rounded-full shadow-sm transition-all duration-150 pointer-events-none"
          style={{ left: `calc(${pct}% - 8px)` }}
        />
      </div>
    </div>
  );
}

function StatRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0">
      <span className="text-[12px] text-gray-500 font-medium">{label}</span>
      <AnimatePresence mode="wait">
        <motion.span
          key={value}
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={`text-[13px] font-bold tabular-nums ${accent ? 'text-emerald-600' : 'text-gray-900'}`}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export default function CapitalStructure() {
  const { scenario } = useDashboard();
  const m = scenarioMetrics[scenario];

  const totalCapital = assetData.acquisitionPrice + m.capex;

  const [ltv, setLtv] = useState(65);
  const [rate, setRate] = useState(6.87);
  const [mezzUsage, setMezzUsage] = useState(8);

  const figures = useMemo(() => {
    const seniorDebt = (totalCapital * ltv) / 100;
    const mezzDebt = (totalCapital * mezzUsage) / 100;
    const equity = Math.max(0, totalCapital - seniorDebt - mezzDebt);

    const seniorWeight = seniorDebt / totalCapital;
    const mezzWeight = mezzDebt / totalCapital;
    const equityWeight = equity / totalCapital;

    const blendedCost =
      seniorWeight * rate + mezzWeight * MEZZ_RATE + equityWeight * EQUITY_COST;

    const debtService = seniorDebt * (rate / 100) + mezzDebt * (MEZZ_RATE / 100);

    const loanToCost = ((seniorDebt + mezzDebt) / totalCapital) * 100;
    const loanToValue = ((seniorDebt + mezzDebt) / m.exitValue) * 100;

    return {
      seniorDebt,
      mezzDebt,
      equity,
      seniorPct: seniorWeight * 100,
      mezzPct: mezzWeight * 100,
      equityPct: equityWeight * 100,
      blendedCost,
      debtService,
      loanToCost,
      loanToValue,
    };
  }, [totalCapital, ltv, rate, mezzUsage, m.exitValue]);

  const dscrBurden = figures.debtService / m.noiStabilized;
  const burdenLabel = dscrBurden < 0.5 ? 'Comfortable' : dscrBurden < 0.7 ? 'Moderate' : 'Elevated';
  const burdenColor = dscrBurden < 0.5 ? 'text-emerald-600' : dscrBurden < 0.7 ? 'text-amber-600' : 'text-red-500';

  return (
    <section>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Capital Structure</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">How the asset is financed</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div
          className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <div>
              <p className="text-[11px] text-gray-500 font-medium">Capital Stack</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Total capital requirement</p>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={totalCapital}
                initial={{ opacity: 0, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xl font-bold text-gray-900 tabular-nums"
              >
                ${totalCapital.toFixed(1)}M
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="mb-2 flex h-10 w-full rounded-lg overflow-hidden border border-gray-100">
            <motion.div
              className="bg-gray-900 flex items-center justify-center text-[10px] font-semibold text-white relative group"
              animate={{ width: `${figures.seniorPct}%` }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {figures.seniorPct > 10 && <span>Senior · {figures.seniorPct.toFixed(0)}%</span>}
            </motion.div>
            <motion.div
              className="bg-gray-500 flex items-center justify-center text-[10px] font-semibold text-white"
              animate={{ width: `${figures.mezzPct}%` }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {figures.mezzPct > 5 && <span>Mezz · {figures.mezzPct.toFixed(0)}%</span>}
            </motion.div>
            <motion.div
              className="bg-emerald-500 flex items-center justify-center text-[10px] font-semibold text-white"
              animate={{ width: `${figures.equityPct}%` }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {figures.equityPct > 10 && <span>Equity · {figures.equityPct.toFixed(0)}%</span>}
            </motion.div>
          </div>

          <div className="flex items-center gap-5 mb-6 mt-3">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm bg-gray-900" />
              <span className="text-[10px] text-gray-500">Senior Debt</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm bg-gray-500" />
              <span className="text-[10px] text-gray-500">Mezzanine</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              <span className="text-[10px] text-gray-500">Equity</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6 pb-6 border-b border-gray-50">
            {[
              { label: 'Equity', value: `$${figures.equity.toFixed(1)}M`, accent: true },
              { label: 'Senior Debt', value: `$${figures.seniorDebt.toFixed(1)}M` },
              { label: 'Mezzanine Debt', value: `$${figures.mezzDebt.toFixed(1)}M` },
            ].map((f) => (
              <div key={f.label}>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1.5">{f.label}</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={f.value}
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`text-[15px] font-bold tabular-nums ${f.accent ? 'text-emerald-600' : 'text-gray-900'}`}
                  >
                    {f.value}
                  </motion.p>
                </AnimatePresence>
              </div>
            ))}
          </div>

          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-4">Controls</p>
          <div className="space-y-5">
            <Slider
              label="Loan-to-Value"
              value={ltv}
              onChange={setLtv}
              min={40}
              max={80}
              step={1}
              unit="%"
            />
            <Slider
              label="Interest Rate"
              value={rate}
              onChange={setRate}
              min={4}
              max={10}
              step={0.05}
              unit="%"
              formatted={rate.toFixed(2)}
            />
            <Slider
              label="Mezzanine Usage"
              value={mezzUsage}
              onChange={setMezzUsage}
              min={0}
              max={20}
              step={1}
              unit="%"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div
            className="bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-3">Blended Cost of Capital</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={figures.blendedCost.toFixed(2)}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-3xl font-bold tracking-tight tabular-nums text-emerald-500"
              >
                {figures.blendedCost.toFixed(2)}%
              </motion.p>
            </AnimatePresence>
            <p className="text-[11px] text-gray-400 mt-1.5">
              Weighted by equity, senior, and mezz
            </p>
          </div>

          <div
            className="bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-3">Debt Service Burden</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={figures.debtService.toFixed(2)}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-3xl font-bold tracking-tight tabular-nums text-gray-900"
              >
                ${figures.debtService.toFixed(2)}M
              </motion.p>
            </AnimatePresence>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-[11px] font-semibold ${burdenColor}`}>{burdenLabel}</span>
              <span className="text-gray-200">·</span>
              <span className="text-[11px] text-gray-400">{(dscrBurden * 100).toFixed(0)}% of stabilized NOI</span>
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
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.15em] mb-3">Equity at Risk</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={figures.equity.toFixed(1)}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-3xl font-bold tracking-tight tabular-nums text-emerald-400"
                >
                  ${figures.equity.toFixed(1)}M
                </motion.p>
              </AnimatePresence>
              <p className="text-[11px] text-gray-500 mt-1.5">
                {figures.equityPct.toFixed(1)}% of total capital
              </p>
            </div>
          </div>

          <div
            className="bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <StatRow label="Total Capital" value={`$${totalCapital.toFixed(1)}M`} />
            <StatRow label="Loan-to-Cost" value={`${figures.loanToCost.toFixed(1)}%`} />
            <StatRow label="Loan-to-Value" value={`${figures.loanToValue.toFixed(1)}%`} accent />
          </div>
        </div>
      </div>
    </section>
  );
}
