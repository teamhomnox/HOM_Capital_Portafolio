import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Save, Layers, Target, Scale, Gauge, Building2, MapPin, Check } from 'lucide-react';
import { portfolioAssets, PortfolioAsset } from '../data/portfolioAssets';
import { supabase } from '../lib/supabase';

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  formatted,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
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

function MetricBlock({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">{label}</p>
      <AnimatePresence mode="wait">
        <motion.p
          key={value}
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-xl font-bold tracking-tight tabular-nums ${accent ? 'text-emerald-600' : 'text-gray-900'}`}
        >
          {value}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export default function PortfolioSimulationView() {
  const [totalCapital, setTotalCapital] = useState(750);
  const [concentrationLimit, setConcentrationLimit] = useState(25);
  const [targetRisk, setTargetRisk] = useState(45);
  const [weights, setWeights] = useState<Record<string, number>>(() => {
    const w: Record<string, number> = {};
    portfolioAssets.forEach((a) => (w[a.id] = a.baseWeight));
    const total = Object.values(w).reduce((s, v) => s + v, 0);
    Object.keys(w).forEach((k) => (w[k] = (w[k] / total) * 100));
    return w;
  });
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'anon'>('idle');

  useEffect(() => {
    const totalW = Object.values(weights).reduce((s, v) => s + v, 0);
    if (Math.abs(totalW - 100) > 0.01 && totalW > 0) {
      const normalized: Record<string, number> = {};
      Object.keys(weights).forEach((k) => (normalized[k] = (weights[k] / totalW) * 100));
      setWeights(normalized);
    }
  }, []);

  const applyConcentrationLimit = (raw: Record<string, number>, limit: number) => {
    const capped: Record<string, number> = {};
    Object.keys(raw).forEach((k) => (capped[k] = Math.min(raw[k], limit)));
    const total = Object.values(capped).reduce((s, v) => s + v, 0);
    if (total === 0) return capped;
    const scaled: Record<string, number> = {};
    Object.keys(capped).forEach((k) => (scaled[k] = (capped[k] / total) * 100));
    return scaled;
  };

  const effectiveWeights = useMemo(
    () => applyConcentrationLimit(weights, concentrationLimit),
    [weights, concentrationLimit]
  );

  const portfolio = useMemo(() => {
    const assets = portfolioAssets.map((a) => {
      const w = effectiveWeights[a.id] ?? 0;
      const capital = (w / 100) * totalCapital;
      return { ...a, weight: w, capital };
    });

    const wIRR = assets.reduce((s, a) => s + (a.weight / 100) * a.irr, 0);
    const wLoss = assets.reduce((s, a) => s + (a.weight / 100) * a.expectedLoss, 0);
    const wStab = assets.reduce((s, a) => s + (a.weight / 100) * a.stabilizationMonths, 0);
    const wRisk = assets.reduce((s, a) => s + (a.weight / 100) * a.riskScore, 0);
    const valueCreation = totalCapital * (wIRR / 100) * 5;
    const riskDelta = wRisk - targetRisk;

    return { assets, wIRR, wLoss, wStab, wRisk, valueCreation, riskDelta };
  }, [effectiveWeights, totalCapital, targetRisk]);

  const updateWeight = (id: string, value: number) => {
    const next = { ...weights, [id]: Math.min(value, concentrationLimit) };
    const totalOthers = Object.keys(next).filter((k) => k !== id).reduce((s, k) => s + next[k], 0);
    const remaining = 100 - next[id];
    if (totalOthers > 0 && remaining >= 0) {
      Object.keys(next).forEach((k) => {
        if (k !== id) next[k] = (next[k] / totalOthers) * remaining;
      });
    }
    setWeights(next);
  };

  const saveScenario = async () => {
    setSaveState('saving');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSaveState('anon');
      setTimeout(() => setSaveState('idle'), 2200);
      return;
    }
    const allocations = portfolio.assets.map((a) => ({ asset_id: a.id, weight: a.weight }));
    const { error } = await supabase.from('portfolio_simulations').insert({
      user_id: user.id,
      name: `Scenario ${new Date().toLocaleDateString()}`,
      total_capital: totalCapital,
      target_risk: targetRisk,
      concentration_limit: concentrationLimit,
      allocations,
      metrics: {
        weighted_irr: portfolio.wIRR,
        weighted_loss: portfolio.wLoss,
        weighted_stabilization: portfolio.wStab,
        weighted_risk: portfolio.wRisk,
        value_creation: portfolio.valueCreation,
      },
    });
    if (error) {
      setSaveState('idle');
      return;
    }
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 2200);
  };

  const scatterMax = { risk: 100, irr: 25 };

  return (
    <section className="space-y-10">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-px h-6 bg-emerald-500 shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-gray-900 tracking-tight flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
                Portfolio Simulation
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5">Institutional capital deployment across the Homnox platform</p>
            </div>
          </div>
        </div>
        <button
          onClick={saveScenario}
          disabled={saveState === 'saving'}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gray-950 text-white text-[11px] font-semibold hover:bg-gray-800 transition-colors disabled:opacity-60"
        >
          {saveState === 'saved' ? (
            <>
              <Check className="w-3 h-3" strokeWidth={2.5} />
              Scenario Saved
            </>
          ) : saveState === 'anon' ? (
            <>Sign in to persist</>
          ) : saveState === 'saving' ? (
            <>Saving…</>
          ) : (
            <>
              <Save className="w-3 h-3" strokeWidth={2} />
              Save Scenario
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Capital', value: `$${totalCapital.toFixed(0)}M`, icon: Layers },
          { label: 'Assets', value: `${portfolioAssets.length}`, icon: Building2 },
          { label: 'Weighted IRR', value: `${portfolio.wIRR.toFixed(2)}%`, icon: Gauge, accent: true },
          { label: 'Weighted Loss', value: `${portfolio.wLoss.toFixed(2)}%`, icon: Scale },
          { label: 'Avg. Stab. Time', value: `${portfolio.wStab.toFixed(1)} mo`, icon: Target },
          { label: 'Value Creation', value: `$${portfolio.valueCreation.toFixed(0)}M`, icon: Briefcase, accent: true },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="bg-white rounded-2xl border border-gray-100 p-5"
              style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em]">{m.label}</span>
                <Icon className="w-3 h-3 text-gray-300" strokeWidth={2} />
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={m.value}
                  initial={{ opacity: 0, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`text-xl font-bold tracking-tight tabular-nums ${m.accent ? 'text-emerald-600' : 'text-gray-900'}`}
                >
                  {m.value}
                </motion.p>
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div
          className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[11px] font-semibold text-gray-700">Asset Allocation</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Capital distribution across portfolio positions</p>
            </div>
            <p className="text-[10px] text-gray-400 tabular-nums">
              {Object.values(effectiveWeights).reduce((s, v) => s + v, 0).toFixed(1)}% allocated
            </p>
          </div>

          <div className="space-y-4">
            {portfolio.assets.map((a: PortfolioAsset & { weight: number; capital: number }) => {
              const capped = weights[a.id] >= concentrationLimit - 0.5;
              return (
                <div key={a.id} className="group">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[12px] font-semibold text-gray-900 truncate">{a.name}</p>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-50 text-gray-500 font-medium uppercase tracking-wider">
                          {a.type}
                        </span>
                        {capped && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-medium uppercase tracking-wider">
                            Capped
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5" strokeWidth={2} />
                          {a.market}
                        </span>
                        <span className="tabular-nums">IRR {a.irr.toFixed(1)}%</span>
                        <span className="tabular-nums">EL {a.expectedLoss.toFixed(1)}%</span>
                        <span className="tabular-nums">{a.stabilizationMonths} mo</span>
                        <span className="tabular-nums">Risk {a.riskScore}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[13px] font-bold tabular-nums text-gray-900">${a.capital.toFixed(1)}M</p>
                      <p className="text-[10px] tabular-nums text-emerald-600 font-semibold">{a.weight.toFixed(1)}%</p>
                    </div>
                  </div>
                  <div className="relative h-1.5 bg-gray-50 rounded-full overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-emerald-500 rounded-full"
                      animate={{ width: `${a.weight}%` }}
                      transition={{ duration: 0.3 }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={concentrationLimit}
                      step={0.5}
                      value={Math.min(weights[a.id], concentrationLimit)}
                      onChange={(e) => updateWeight(a.id, Number(e.target.value))}
                      className="absolute inset-0 w-full opacity-0 cursor-pointer h-6 -top-2"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div
            className="bg-white rounded-2xl border border-gray-100 p-6"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          >
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-4">
              Allocation Controls
            </p>
            <div className="space-y-5">
              <Slider
                label="Total Capital Available"
                value={totalCapital}
                min={100}
                max={2500}
                step={25}
                unit="M"
                onChange={setTotalCapital}
                formatted={`$${totalCapital}`}
              />
              <Slider
                label="Concentration Limit"
                value={concentrationLimit}
                min={10}
                max={40}
                step={1}
                unit="%"
                onChange={setConcentrationLimit}
              />
              <Slider
                label="Target Risk Level"
                value={targetRisk}
                min={20}
                max={80}
                step={1}
                unit=""
                onChange={setTargetRisk}
              />
            </div>

            <div className="mt-6 pt-5 border-t border-gray-50 space-y-3">
              <MetricBlock label="Weighted Risk" value={portfolio.wRisk.toFixed(1)} />
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1">Risk vs Target</p>
                <div className="flex items-baseline gap-2">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={portfolio.riskDelta.toFixed(1)}
                      initial={{ opacity: 0, y: -3 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`text-lg font-bold tabular-nums ${portfolio.riskDelta > 0 ? 'text-amber-600' : 'text-emerald-600'}`}
                    >
                      {portfolio.riskDelta > 0 ? '+' : ''}
                      {portfolio.riskDelta.toFixed(1)}
                    </motion.p>
                  </AnimatePresence>
                  <span className="text-[10px] text-gray-400">
                    {portfolio.riskDelta > 0 ? 'above target' : 'within tolerance'}
                  </span>
                </div>
              </div>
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
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.15em] mb-3">
                Portfolio Value Creation
              </p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={portfolio.valueCreation.toFixed(1)}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-3xl font-bold tracking-tight tabular-nums text-emerald-400"
                >
                  ${portfolio.valueCreation.toFixed(0)}M
                </motion.p>
              </AnimatePresence>
              <p className="text-[11px] text-gray-500 mt-1.5">
                Projected 5-year gross value creation at {portfolio.wIRR.toFixed(1)}% weighted IRR.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div
        className="bg-white rounded-2xl border border-gray-100 p-6"
        style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-[11px] font-semibold text-gray-700">Risk / Return Map</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Each position sized by capital allocation</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-gray-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Position
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-px bg-gray-300" />
              Target risk
            </span>
          </div>
        </div>

        <div className="relative h-80 border-l border-b border-gray-100 ml-10 mb-8">
          {[0, 25, 50, 75, 100].map((y) => (
            <div
              key={`y-${y}`}
              className="absolute left-0 right-0 border-t border-dashed border-gray-50"
              style={{ top: `${100 - y}%` }}
            >
              <span className="absolute -left-10 -top-2 text-[9px] text-gray-300 tabular-nums w-8 text-right">
                {((y / 100) * scatterMax.irr).toFixed(0)}%
              </span>
            </div>
          ))}
          {[0, 25, 50, 75, 100].map((x) => (
            <div
              key={`x-${x}`}
              className="absolute top-0 bottom-0 border-l border-dashed border-gray-50"
              style={{ left: `${x}%` }}
            >
              <span className="absolute -bottom-5 -translate-x-1/2 text-[9px] text-gray-300 tabular-nums">
                {((x / 100) * scatterMax.risk).toFixed(0)}
              </span>
            </div>
          ))}

          <div
            className="absolute top-0 bottom-0 w-px bg-emerald-200"
            style={{ left: `${(targetRisk / scatterMax.risk) * 100}%` }}
          >
            <span className="absolute -top-4 -translate-x-1/2 text-[9px] font-semibold text-emerald-600 bg-white px-1">
              target
            </span>
          </div>

          {portfolio.assets.map((a) => {
            const x = (a.riskScore / scatterMax.risk) * 100;
            const y = (a.irr / scatterMax.irr) * 100;
            const size = 8 + Math.sqrt(a.weight) * 6;
            return (
              <motion.div
                key={a.id}
                className="absolute"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{
                  opacity: a.weight > 0.1 ? 1 : 0.25,
                  scale: 1,
                  left: `calc(${x}% - ${size / 2}px)`,
                  bottom: `calc(${y}% - ${size / 2}px)`,
                }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={{ width: size, height: size }}
              >
                <div className="relative group w-full h-full">
                  <div className="w-full h-full rounded-full bg-emerald-500/80 border border-emerald-600 shadow-sm" />
                  <div className="absolute left-1/2 -translate-x-1/2 -top-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap bg-gray-950 text-white text-[10px] font-medium px-2 py-1 rounded shadow-lg z-10">
                    <div className="font-semibold">{a.name}</div>
                    <div className="text-gray-400 tabular-nums">
                      {a.irr.toFixed(1)}% · risk {a.riskScore} · {a.weight.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

          <span className="absolute -left-10 top-0 text-[9px] font-semibold text-gray-400 uppercase tracking-wider rotate-[-90deg] origin-top-left translate-y-8">
            IRR
          </span>
          <span className="absolute left-1/2 -translate-x-1/2 -bottom-8 text-[9px] font-semibold text-gray-400 uppercase tracking-wider">
            Risk Score
          </span>
        </div>
      </div>
    </section>
  );
}
