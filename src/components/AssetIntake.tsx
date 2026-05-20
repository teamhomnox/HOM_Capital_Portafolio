import { motion } from 'framer-motion';
import { assetData, summaryCards } from '../data/mockData';

const fields = [
  { label: 'Asset Type', value: assetData.type },
  { label: 'GFA', value: `${assetData.size.toLocaleString()} sqft` },
  { label: 'Acquisition Price', value: `$${assetData.acquisitionPrice}M` },
  { label: 'Year Built', value: String(assetData.yearBuilt) },
  { label: 'Vacancy', value: `${assetData.vacancy}%` },
  { label: 'Market Rent', value: `$${assetData.marketRent} psf` },
  { label: 'Current NOI', value: `$${assetData.currentNOI}M` },
  { label: 'Cap Rate', value: `${assetData.capRate}%` },
  { label: 'Region', value: assetData.region },
];

export default function AssetIntake() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Asset Intake</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Subject property · Pre-loaded for analysis</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div
          className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          <div className="px-6 py-5 border-b border-gray-50 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-base font-bold text-gray-900 tracking-tight truncate">{assetData.name}</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Office · {assetData.region} · {assetData.yearBuilt} vintage</p>
            </div>
            <span className="shrink-0 text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-full">
              Value-Add
            </span>
          </div>
          <div className="px-6 py-6 grid grid-cols-3 gap-x-6 gap-y-5">
            {fields.map((field) => (
              <div key={field.label} className="min-w-0">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em] mb-1.5 truncate">
                  {field.label}
                </p>
                <p className="text-[13px] font-bold text-gray-900 tabular-nums truncate">{field.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.12em]">
            Initial Assessment
          </p>
          {summaryCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className="bg-white rounded-xl border border-gray-100 px-5 py-4 flex items-center justify-between gap-3 hover:-translate-y-0.5 transition-all duration-200"
              style={{ boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}
            >
              <p className="text-[11px] text-gray-500 font-medium min-w-0 truncate">{card.label}</p>
              <span className={`shrink-0 text-[13px] font-bold ${card.color}`}>{card.value}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
