import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Calendar, ShieldCheck, TrendingDown } from 'lucide-react';
import { assetData, scenarioMetrics } from '../data/mockData';
import { useDashboard } from '../context/DashboardContext';

const BASE_RATE = 6.87;
const BASE_LTV = 0.65;
const MATURITY_YEARS = 5;
const REFI_WINDOW_MONTHS = 9;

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

function Stat({ label, value, tone = 'default' }: { label: string; value: string; tone?: 'default' | 'good' | 'warn' | 'bad' }) {
  const color =
    tone === 'good' ? 'text-emerald-600' :
    tone === 'warn' ? 'text-amber-600' :
    tone === 'bad' ? 'text-red-500' : 'text-gray-900';
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <span className="text-[12px] text-gray-500 font-medium">{label}</span>
      <AnimatePresence mode="wait">
        <motion.span
          key={value}
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={`text-[13px] font-bold tabular-nums ${color}`}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export default function RefinancingRisk() {
  const { scenario } = useDashboard();
  const m = scenarioMetrics[scenario];

  const totalCapital = assetData.acquisitionPrice + m.capex;
  const loanAmount = totalCapital * BASE_LTV;

  const [rateShock, setRateShock] = useState(0);
  const [capExpansion, setCapExpansion] = useState(0);
  const [noiHaircut, setNoiHaircut] = useState(0);

  const risk = useMemo(() => {
    const stressedRate = BASE_RATE + rateShock / 100;
    const stressedNoi = m.noiStabilized * (1 - noiHaircut / 100);

    const baseDs = loanAmount * (BASE_RATE / 100);
    const stressedDs = loanAmount * (stressedRate / 100);

    const baseDscr = m.noiStabilized / baseDs;
    const stressedDscr = stressedNoi / stressedDs;

    const debtYield = (stressedNoi / loanAmount) * 100;

    const stressedCap = assetData.capRate + capExpansion / 100;
    const impliedValue = stressedNoi / (stressedCap / 100);
    const stressedLtv = (loanAmount / impliedValue) * 100;

    const equityReturnImpact =
      ((baseDscr - stressedDscr) / baseDscr) * 100 +
      Math.max(0, stressedLtv - 75) * 0.4;

    let score =
      Math.max(0, (1.35 - stressedDscr) * 45) +
      Math.max(0, stressedLtv - 65) * 1.1 +
      Math.max(0, 9.5 - debtYield) * 4 +
      Math.max(0, rateShock) * 0.06;
    score = Math.min(100, Math.max(4, score));

    const label: 'Low' | 'Moderate' | 'High' =
      score < 28 ? 'Low' : score < 58 ? 'Moderate' : 'High';

    return {
      stressedRate,
      baseDs,
      stressedDs,
      baseDscr,
      stressedDscr,
      debtYield,
      stressedLtv,
      equityReturnImpact,
      score,
      label,
      impliedValue,
    };
  }, [rateShock, capExpansion, noiHaircut, loanAmount, m.noiStabilized]);

  const riskColor =
    risk.label === 'Low' ? 'emerald' :
    risk.label === 'Moderate' ? 'amber' : 'red';

  const riskBg = { emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100', amber: 'bg-amber-50 text-amber-700 border-amber-100', red: 'bg-red-50 text-red-700 border-red-100' }[riskColor];
  const riskDot = { emerald: 'bg-emerald-500', amber: 'bg-amber-500', red: 'bg-red-500' }[riskColor];
  const riskBar = { emerald: 'bg-emerald-500', amber: 'bg-amber-500', red: 'bg-red-500' }[riskColor];

  const now = new Date();
  const maturity = new Date(now.getFullYear() + MATURITY_YEARS, now.getMonth(), 1);
  const refiStart = new Date(maturity.getFullYear(), maturity.getMonth() - REFI_WINDOW_MONTHS, 1);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const todayPct = 0;
  const refiPct = ((refiStart.getTime() - now.getTime()) / (maturity.getTime() - now.getTime())) * 100;

  return (
    <section>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Refinancing Risk</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Debt maturity and rollover exposure</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div
          className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div>
              <p className="text-[11px] text-gray-500 font-medium flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-gray-400" strokeWidth={2} />
                Maturity Timeline
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">Refinance window opens {REFI_WINDOW_MONTHS} months before maturity</p>
            </div>
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-semibold ${riskBg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${riskDot}`} />
              {risk.label} Refinance Risk
            </div>
          </div>

          <div className="relative mb-10">
            <div className="h-1.5 bg-gray-100 rounded-full w-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-400 rounded-full"
                style={{ width: '100%' }}
              />
            </div>
            <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${todayPct}%` }}>
              <div className="w-3 h-3 rounded-full bg-gray-900 border-2 border-white shadow" />
              <div className="absolute top-5 -translate-x-1/2 whitespace-nowrap">
                <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-[0.12em]">Today</p>
                <p className="text-[11px] font-bold text-gray-900">{fmt(now)}</p>
              </div>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${refiPct}%` }}>
              <div className="w-3 h-3 rounded-full bg-white border-2 border-amber-500 shadow" />
              <div className="absolute top-5 -translate-x-1/2 whitespace-nowrap">
                <p className="text-[9px] font-semibold text-amber-500 uppercase tracking-[0.12em]">Refi Window</p>
                <p className="text-[11px] font-bold text-gray-900">{fmt(refiStart)}</p>
              </div>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2" style={{ left: '100%' }}>
              <div className="w-3 h-3 -translate-x-full rounded-full bg-gray-900 border-2 border-white shadow" />
              <div className="absolute top-5 right-0 whitespace-nowrap">
                <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-[0.12em] text-right">Maturity</p>
                <p className="text-[11px] font-bold text-gray-900 text-right">{fmt(maturity)}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 mt-6 border-t border-gray-50">
            {[
              { label: 'DSCR (stressed)', value: risk.stressedDscr.toFixed(2) + 'x', tone: risk.stressedDscr < 1.2 ? 'bad' : risk.stressedDscr < 1.4 ? 'warn' : 'good' },
              { label: 'Debt Yield', value: risk.debtYield.toFixed(2) + '%', tone: risk.debtYield < 8 ? 'warn' : 'good' },
              { label: 'Stressed LTV', value: risk.stressedLtv.toFixed(1) + '%', tone: risk.stressedLtv > 75 ? 'warn' : 'default' },
              { label: 'Risk Score', value: risk.score.toFixed(0) + ' / 100', tone: risk.score > 58 ? 'bad' : risk.score > 28 ? 'warn' : 'good' },
            ].map((f) => {
              const c =
                f.tone === 'good' ? 'text-emerald-600' :
                f.tone === 'warn' ? 'text-amber-600' :
                f.tone === 'bad' ? 'text-red-500' : 'text-gray-900';
              return (
                <div key={f.label}>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1.5">{f.label}</p>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={f.value}
                      initial={{ opacity: 0, y: -3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`text-[15px] font-bold tabular-nums ${c}`}
                    >
                      {f.value}
                    </motion.p>
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-50">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-4">Stress Controls</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Control
                label="Rate Shock"
                value={rateShock}
                onChange={setRateShock}
                min={-150}
                max={400}
                step={25}
                unit="bps"
                formatted={(rateShock >= 0 ? '+' : '') + rateShock}
              />
              <Control
                label="Exit Cap Expansion"
                value={capExpansion}
                onChange={setCapExpansion}
                min={0}
                max={200}
                step={10}
                unit="bps"
                formatted={'+' + capExpansion}
              />
              <Control
                label="NOI Haircut"
                value={noiHaircut}
                onChange={setNoiHaircut}
                min={0}
                max={30}
                step={1}
                unit="%"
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
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em]">Refinance Risk Score</p>
              {risk.label === 'High' ? (
                <AlertTriangle className="w-3.5 h-3.5 text-red-500" strokeWidth={2} />
              ) : risk.label === 'Low' ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2} />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
              )}
            </div>
            <div className="flex items-baseline gap-2 mb-3">
              <AnimatePresence mode="wait">
                <motion.p
                  key={risk.score.toFixed(0)}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-3xl font-bold tracking-tight tabular-nums text-gray-900"
                >
                  {risk.score.toFixed(0)}
                </motion.p>
              </AnimatePresence>
              <span className="text-[12px] text-gray-400">/ 100</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${riskBar}`}
                animate={{ width: `${risk.score}%` }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <p className="text-[11px] text-gray-400 mt-2">
              Weighted from DSCR, LTV, debt yield, and rate stress
            </p>
          </div>

          <div
            className="bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em]">Refinance Stress</p>
              <span className="text-[10px] text-gray-400">base → stressed</span>
            </div>

            <div className="space-y-0">
              <Stat
                label="Base Refi Rate"
                value={`${BASE_RATE.toFixed(2)}%`}
              />
              <Stat
                label="Stressed Refi Rate"
                value={`${risk.stressedRate.toFixed(2)}%`}
                tone={rateShock > 100 ? 'warn' : 'default'}
              />
              <Stat
                label="DSCR Impact"
                value={`${risk.baseDscr.toFixed(2)}x → ${risk.stressedDscr.toFixed(2)}x`}
                tone={risk.stressedDscr < 1.2 ? 'bad' : risk.stressedDscr < risk.baseDscr * 0.85 ? 'warn' : 'default'}
              />
              <Stat
                label="Equity Return Impact"
                value={`−${Math.max(0, risk.equityReturnImpact).toFixed(1)}%`}
                tone={risk.equityReturnImpact > 20 ? 'bad' : risk.equityReturnImpact > 10 ? 'warn' : 'good'}
              />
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
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.15em] mb-3">Exit Cap Sensitivity</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={risk.impliedValue.toFixed(1)}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-3xl font-bold tracking-tight tabular-nums text-emerald-400"
                >
                  ${risk.impliedValue.toFixed(1)}M
                </motion.p>
              </AnimatePresence>
              <p className="text-[11px] text-gray-500 mt-1.5">
                Implied value at {(assetData.capRate + capExpansion / 100).toFixed(2)}% cap · LTV {risk.stressedLtv.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
