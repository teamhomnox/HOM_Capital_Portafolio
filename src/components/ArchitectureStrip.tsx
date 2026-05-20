import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const nodes = [
  { label: 'Asset', sub: 'Physical Layer', tooltip: 'Digital Twin Engine', num: '01' },
  { label: 'Verified Data', sub: 'Sensor Layer', tooltip: 'Sensor Fusion Subsystem', num: '02' },
  { label: 'Compliance', sub: 'Policy Layer', tooltip: 'Policy & Compliance Engine', num: '03' },
  { label: 'Execution', sub: 'Build Layer', tooltip: 'Build Orchestration Engine', num: '04' },
  { label: 'Capital State', sub: 'Financial Layer', tooltip: 'Sovereign Capital & Risk Engine', num: '05' },
];

export default function ArchitectureStrip() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="bg-gray-200 border-b border-gray-900">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex items-stretch">
        {nodes.map((node, i) => (
          <div key={node.label} className="flex items-stretch flex-1 min-w-0">
            <div
              className="flex-1 relative cursor-default overflow-hidden"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              <div className={`flex flex-col justify-center px-4 py-4 h-full transition-colors duration-200 ${
                active === i ? 'bg-[#10B981]/70' : ''
              }`}>
                <span className="text-[9px] font-semibold text-gray-900 tracking-widest mb-1">{node.num}</span>
                <span className={`text-[11px] font-semibold truncate transition-colors duration-200 ${
                  active === i ? 'text-black-600' : 'text-gray-400'
                }`}>
                  {node.label}
                </span>
                <span className="text-[9px] text-gray-900 mt-0.5 truncate">{node.sub}</span>
              </div>

              <AnimatePresence>
                {active === i && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 z-50 pointer-events-none"
                  >
                    <div className="bg-emerald-600 text-white text-[10px] font-medium px-3 py-1.5 whitespace-nowrap shadow-xl">
                      <span className="text-emerald-200 mr-1.5">→</span>
                      {node.tooltip}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {i < nodes.length - 1 && (
              <div className="flex items-center py-4 shrink-0">
                <div className="w-3 h-px bg-gray-300" />
                <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 12 12">
                  <path d="M3 6h6M7 4l2 2-2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
