import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scenario, scenarioMetrics } from '../data/mockData';

interface Props {
  scenario: Scenario;
}

function useCountUp(target: number, duration = 1.0, delay = 0, decimals = 1) {
  const [value, setValue] = useState(target);
  const prevTarget = useRef(target);

  useEffect(() => {
    const from = prevTarget.current;
    prevTarget.current = target;

    let startTime: number | null = null;
    let raf: number;

    const timer = setTimeout(() => {
      const step = (now: number) => {
        if (!startTime) startTime = now;
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / (duration * 1000), 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = from + (target - from) * eased;
        setValue(parseFloat(current.toFixed(decimals)));
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay * 1000);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, duration, delay, decimals]);

  return value;
}

interface MetricCardProps {
  label: string;
  sublabel: string;
  rawValue: number;
  suffix: string;
  prefix: string;
  delta: string;
  deltaLabel: string;
  deltaPositive: boolean;
  scenario: Scenario;
  index: number;
  decimals?: number;
}

function MetricCard({ label, sublabel, rawValue, suffix, prefix, delta, deltaLabel, deltaPositive, scenario, index, decimals = 1 }: MetricCardProps) {
  const isActive = scenario === 'homnox';
  const animated = useCountUp(rawValue, 1.0, index * 0.08, decimals);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{
        y: -3,
        scale: 1.015,
        boxShadow: isActive && deltaPositive
          ? '0 20px 48px -12px rgba(16,185,129,0.14)'
          : '0 20px 40px -12px rgba(0,0,0,0.09)',
        transition: { duration: 0.2 },
      }}
      className="bg-white rounded-3xl border border-gray-100 p-8 relative overflow-hidden cursor-default"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
    >
      {isActive && deltaPositive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: index * 0.07 + 0.2 }}
          className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
        />
      )}

      {isActive && deltaPositive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.07, 0] }}
          transition={{ duration: 1.6, delay: index * 0.07 + 0.1 }}
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(16,185,129,0.13) 0%, transparent 70%)' }}
        />
      )}

      <div className="mb-6">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-0.5">{label}</p>
        <p className="text-[10px] text-gray-300 tracking-wide">{sublabel}</p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${scenario}-val`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className={`text-5xl font-bold tracking-tight tabular-nums leading-none mb-5 ${
            isActive && deltaPositive ? 'text-emerald-500' : 'text-gray-900'
          }`}
        >
          {prefix}{animated}{suffix}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${scenario}-delta`}
          initial={{ opacity: 0, x: -6, y: 2 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
            isActive && deltaPositive
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
              : 'bg-gray-50 text-gray-500 border border-gray-100'
          }`}
        >
          {isActive && deltaPositive ? (
            <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 12 12">
              <path d="M6 9V3M3 6l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 12 12">
              <path d="M6 3v6M3 6l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          <span>{delta}</span>
          <span className={`font-normal ${isActive ? 'text-emerald-500' : 'text-gray-400'}`}>{deltaLabel}</span>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

export default function ExecutiveMetrics({ scenario }: Props) {
  const m = scenarioMetrics[scenario];
  const t = scenarioMetrics.traditional;
  const h = scenarioMetrics.homnox;
  const isHomnox = scenario === 'homnox';

  const cards = [
    {
      label: 'Unlevered IRR',
      sublabel: 'Internal Rate of Return',
      rawValue: m.irr,
      prefix: '',
      suffix: '%',
      decimals: 1,
      delta: isHomnox ? `+${(h.irr - t.irr).toFixed(1)}%` : `-${(h.irr - t.irr).toFixed(1)}%`,
      deltaLabel: 'vs Homnox',
      deltaPositive: isHomnox,
    },
    {
      label: 'Time-to-Stabilize',
      sublabel: 'Execution timeline',
      rawValue: m.timeToStabilize,
      prefix: '',
      suffix: ' mo',
      decimals: 0,
      delta: isHomnox ? `-${t.timeToStabilize - h.timeToStabilize} mo` : `+${t.timeToStabilize - h.timeToStabilize} mo`,
      deltaLabel: 'vs Homnox',
      deltaPositive: isHomnox,
    },
    {
      label: 'Expected Loss',
      sublabel: 'Probability-weighted loss',
      rawValue: m.expectedLoss,
      prefix: '$',
      suffix: 'M',
      decimals: 1,
      delta: isHomnox ? `-$${(t.expectedLoss - h.expectedLoss).toFixed(1)}M` : `+$${(t.expectedLoss - h.expectedLoss).toFixed(1)}M`,
      deltaLabel: 'vs Homnox',
      deltaPositive: isHomnox,
    },
    {
      label: 'NOI Stabilized',
      sublabel: 'Net operating income',
      rawValue: m.noiStabilized,
      prefix: '$',
      suffix: 'M',
      decimals: 1,
      delta: isHomnox ? `+$${(h.noiStabilized - t.noiStabilized).toFixed(1)}M` : `-$${(h.noiStabilized - t.noiStabilized).toFixed(1)}M`,
      deltaLabel: 'vs Homnox',
      deltaPositive: isHomnox,
    },
  ];

  return (
    <section>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-px h-6 bg-emerald-500 shrink-0" />
          <div>
            <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Executive Metrics</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">Key performance indicators by scenario</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold border ${
              isHomnox
                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                : 'bg-gray-50 text-gray-500 border-gray-100'
            }`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${isHomnox ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
            {isHomnox ? 'Homnox Scenario' : 'Traditional Scenario'}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <MetricCard key={card.label} {...card} scenario={scenario} index={i} />
        ))}
      </div>
    </section>
  );
}
