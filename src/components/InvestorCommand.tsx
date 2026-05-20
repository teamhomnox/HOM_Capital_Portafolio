import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { scenarioMetrics } from '../data/mockData';

function InsightCard({ insight, i }: { insight: {
  label: string;
  stat: string;
  subStat: string;
  description: string;
  accent: string;
  bar: number;
  barColor: string;
}; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: i * 0.09, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, boxShadow: '0 24px 48px -12px rgba(0,0,0,0.1)', transition: { duration: 0.2 } }}
      className="bg-white rounded-2xl border border-gray-100 p-7 cursor-default overflow-hidden"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
    >
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-4">{insight.label}</p>
      <div className="flex items-end gap-3 mb-1">
        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: i * 0.09 + 0.2, duration: 0.4 }}
          className={`text-4xl font-bold tracking-tight tabular-nums ${insight.accent}`}
        >
          {insight.stat}
        </motion.p>
        <p className="text-[11px] text-gray-400 mb-1.5 font-medium">{insight.subStat}</p>
      </div>
      <div className="mt-4 mb-5 w-full bg-gray-50 rounded-full h-1.5 overflow-hidden">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${insight.barColor}`}
          initial={{ width: 0 }}
          animate={inView ? { width: `${insight.bar}%` } : {}}
          transition={{ duration: 0.9, delay: i * 0.1 + 0.35, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <p className="text-[12px] text-gray-500 leading-relaxed">{insight.description}</p>
    </motion.div>
  );
}

export default function InvestorCommand() {
  const { scenario } = useDashboard();
  const m = scenarioMetrics[scenario];
  const t = scenarioMetrics.traditional;
  const h = scenarioMetrics.homnox;
  const isHomnox = scenario === 'homnox';

  const bannerRef = useRef<HTMLDivElement>(null);
  const bannerInView = useInView(bannerRef, { once: true, margin: '-60px' });

  const elReduction = Math.round(((t.expectedLoss - h.expectedLoss) / t.expectedLoss) * 100);
  const timeAdv = t.timeToStabilize - h.timeToStabilize;
  const irrDelta = (h.irr - t.irr).toFixed(1);

  const insights = [
    {
      label: 'Risk Compression',
      stat: isHomnox ? `${elReduction}%` : '—',
      subStat: `EL: $${t.expectedLoss}M → $${h.expectedLoss}M`,
      description: isHomnox
        ? 'Real-time evidence-based underwriting and verified milestone gates eliminate information lag from the risk model.'
        : 'Activate Homnox scenario to see risk compression driven by sensor fusion and real-time underwriting.',
      accent: isHomnox ? 'text-emerald-600' : 'text-gray-400',
      bar: isHomnox ? elReduction : 0,
      barColor: 'from-emerald-400 to-emerald-500',
    },
    {
      label: 'Time Advantage',
      stat: isHomnox ? `${timeAdv} mo` : '—',
      subStat: `${t.timeToStabilize} mo → ${h.timeToStabilize} mo`,
      description: isHomnox
        ? 'Sensor-verified build progress collapses the stabilization window and accelerates capital recycling across the portfolio.'
        : 'Activate Homnox to see how verified execution compresses the stabilization timeline.',
      accent: isHomnox ? 'text-sky-600' : 'text-gray-400',
      bar: isHomnox ? 75 : 0,
      barColor: 'from-sky-400 to-sky-500',
    },
    {
      label: 'Capital Efficiency',
      stat: isHomnox ? `${m.moic}×` : `${m.moic}×`,
      subStat: `MOIC vs ${t.moic}× traditional`,
      description: isHomnox
        ? 'Execution variance materially reduced. Lower capex bleed and accelerated NOI recovery directly lift MOIC.'
        : 'Traditional execution delivers baseline MOIC without the benefit of real-time capital management.',
      accent: isHomnox ? 'text-amber-600' : 'text-gray-500',
      bar: isHomnox ? 60 : 38,
      barColor: 'from-amber-400 to-amber-500',
    },
  ];

  return (
    <section>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Investor Command View</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Portfolio-level outcome summary · {isHomnox ? 'Homnox' : 'Traditional'} scenario active</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        {insights.map((insight, i) => (
          <InsightCard key={insight.label} insight={insight} i={i} />
        ))}
      </div>

      <motion.div
        ref={bannerRef}
        initial={{ opacity: 0, y: 20 }}
        animate={bannerInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative bg-gray-950 rounded-3xl overflow-hidden"
        style={{ minHeight: 200 }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at 70% 50%, rgba(16,185,129,0.09) 0%, transparent 60%), radial-gradient(ellipse at 15% 80%, rgba(16,185,129,0.06) 0%, transparent 50%)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={bannerInView ? { opacity: 1, scaleX: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: 'left' }}
          className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-emerald-500/0 via-emerald-500/40 to-emerald-500/0"
        />

        <div className="relative z-10 px-8 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl min-w-0">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={bannerInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.25em] mb-4"
            >
              Homnox · The Capital & Execution Layer
            </motion.p>
            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={bannerInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.22, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-2xl lg:text-[28px] font-bold text-white leading-snug tracking-tight"
            >
              From capital allocation to real-world performance —
              <motion.span
                initial={{ opacity: 0 }}
                animate={bannerInView ? { opacity: 1 } : {}}
                transition={{ delay: 0.55, duration: 0.5 }}
                className="text-emerald-400"
              >
                {' '}in one system.
              </motion.span>
            </motion.h3>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={bannerInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.38, duration: 0.4 }}
              className="mt-6 flex items-center gap-6 flex-wrap"
            >
              {[
                { label: 'Assets Monitored', value: '—' },
                { label: 'Capital Deployed', value: '—' },
                { label: 'Avg IRR Lift', value: `+${irrDelta}%` },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-base font-bold text-white tabular-nums">{stat.value}</p>
                  <p className="text-[10px] text-gray-600 uppercase tracking-wider">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={bannerInView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.3, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="shrink-0 flex flex-col gap-3"
          >
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: '0 12px 32px rgba(16,185,129,0.25)' }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white text-[13px] font-semibold px-7 py-3.5 rounded-xl transition-colors duration-200"
            >
              Request Full Demo
              <ArrowRight size={14} />
            </motion.button>
            <button className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white text-[13px] font-medium px-7 py-3.5 rounded-xl border border-white/10 transition-all duration-200">
              View Documentation
            </button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
