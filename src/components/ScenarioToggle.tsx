import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';

const comparisonRows = [
  { label: 'IRR', traditional: '11.8%', homnox: '17.1%' },
  { label: 'Stabilize', traditional: '24 mo', homnox: '6 mo' },
  { label: 'Exp. Loss', traditional: '$14.1M', homnox: '$3.9M' },
  { label: 'NOI', traditional: '$7.2M', homnox: '$8.4M' },
];

export default function ScenarioToggle() {
  const { scenario, setScenario } = useDashboard();
  const isHomnox = scenario === 'homnox';

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <p className="text-[11px] font-semibold text-gray-400 tracking-[0.2em] uppercase mb-3">
          Execution Scenario
        </p>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          How does the Homnox layer change outcomes?
        </h2>
      </div>

      <div className="relative bg-white rounded-3xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
        <div className="grid grid-cols-2 divide-x divide-gray-100">
          <button
            onClick={() => setScenario('traditional')}
            className={`relative p-8 text-left transition-all duration-300 ${
              !isHomnox ? 'bg-gray-950' : 'bg-white hover:bg-gray-50'
            }`}
          >
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-5">
                <div className={`w-2 h-2 rounded-full ${!isHomnox ? 'bg-gray-500' : 'bg-gray-200'}`} />
                <span className={`text-[11px] font-semibold tracking-widest uppercase ${
                  !isHomnox ? 'text-gray-400' : 'text-gray-300'
                }`}>
                  Traditional
                </span>
              </div>
              <p className={`text-xl font-bold mb-2 ${!isHomnox ? 'text-white' : 'text-gray-700'}`}>
                Market Standard
              </p>
              <p className={`text-xs leading-relaxed mb-6 ${!isHomnox ? 'text-gray-400' : 'text-gray-400'}`}>
                Conventional acquisition, repositioning, and lease-up without real-time data infrastructure.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {comparisonRows.map((r) => (
                  <div key={r.label}>
                    <p className={`text-[10px] uppercase tracking-wider mb-1 ${!isHomnox ? 'text-gray-600' : 'text-gray-400'}`}>
                      {r.label}
                    </p>
                    <p className={`text-base font-bold tabular-nums ${!isHomnox ? 'text-white' : 'text-gray-600'}`}>
                      {r.traditional}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </button>

          <button
            onClick={() => setScenario('homnox')}
            className={`relative p-8 text-left transition-all duration-300 ${
              isHomnox ? 'bg-gray-950' : 'bg-white hover:bg-gray-50'
            }`}
          >
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-5">
                <div className={`w-2 h-2 rounded-full ${isHomnox ? 'bg-emerald-400 animate-pulse' : 'bg-gray-200'}`} />
                <span className={`text-[11px] font-semibold tracking-widest uppercase ${
                  isHomnox ? 'text-emerald-400' : 'text-gray-300'
                }`}>
                  Homnox
                </span>
                <AnimatePresence>
                  {isHomnox && (
                    <motion.span
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-[10px] text-emerald-600 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded-full font-medium"
                    >
                      Active
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <p className={`text-xl font-bold mb-2 ${isHomnox ? 'text-white' : 'text-gray-700'}`}>
                Intelligence Layer
              </p>
              <p className={`text-xs leading-relaxed mb-6 ${isHomnox ? 'text-gray-400' : 'text-gray-400'}`}>
                Sensor fusion, verified milestones, and real-time risk compression throughout hold period.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {comparisonRows.map((r) => (
                  <div key={r.label}>
                    <p className={`text-[10px] uppercase tracking-wider mb-1 ${isHomnox ? 'text-gray-600' : 'text-gray-400'}`}>
                      {r.label}
                    </p>
                    <p className={`text-base font-bold tabular-nums ${isHomnox ? 'text-emerald-400' : 'text-gray-600'}`}>
                      {r.homnox}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </button>
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
          <div className="bg-white border-2 border-gray-100 rounded-full w-10 h-10 flex items-center justify-center shadow-lg">
            <motion.div
              animate={{ rotate: isHomnox ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 16 16">
                <path d="M3 8h10M10 5l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.div>
          </div>
        </div>

        <AnimatePresence>
          {isHomnox && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-emerald-900/50 bg-emerald-950/80 px-8 py-3 flex items-center gap-3 overflow-hidden"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-xs text-emerald-400 font-medium min-w-0 truncate">
                Homnox execution layer active — sensor fusion & risk engine engaged
              </span>
              <div className="ml-auto flex items-center gap-4 text-[11px] text-emerald-700 shrink-0">
                <span>97% telemetry confidence</span>
                <span>·</span>
                <span>23 events verified</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex justify-center mt-6 gap-8">
        {[
          { label: 'IRR Delta', value: '+5.3%' },
          { label: 'EL Reduction', value: '72%' },
          { label: 'Time Saved', value: '18 mo' },
        ].map((stat) => (
          <div key={stat.label} className="text-center">
            <p className={`text-lg font-bold tabular-nums transition-all duration-300 ${
              isHomnox ? 'text-emerald-600 opacity-100' : 'text-gray-400 opacity-30'
            }`}>
              {stat.value}
            </p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-gray-400">
        <div className="flex items-center gap-1.5">
          <div className="w-1 h-1 rounded-full bg-emerald-500" />
          <span>Anchored to live market data</span>
        </div>
        <span className="text-gray-200">·</span>
        <span className="font-medium text-gray-500">Rent: $31.20 psf (RentComp)</span>
        <span className="text-gray-200">·</span>
        <span className="font-medium text-gray-500">Rate: 6.87% (FRED)</span>
        <span className="text-gray-200">·</span>
        <span className="font-medium text-gray-500">Climate Risk: 62 (PropData)</span>
      </div>
    </div>
  );
}
