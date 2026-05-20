import { motion, AnimatePresence } from 'framer-motion';
import { useMarketData } from '../hooks/useMarketData';
import { MarketMetric } from '../data/marketData';
import DataSourceBadge from './DataSourceBadge';
import ApiStatusBar from './ApiStatusBar';

function SkeletonRow() {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-50 animate-pulse">
      <div className="flex flex-col gap-1.5">
        <div className="h-3 w-24 bg-gray-100 rounded" />
        <div className="h-2 w-32 bg-gray-50 rounded" />
      </div>
      <div className="flex items-center gap-8">
        <div className="text-right">
          <div className="h-4 w-16 bg-gray-100 rounded mb-1" />
          <div className="h-2 w-20 bg-gray-50 rounded" />
        </div>
        <div className="text-right">
          <div className="h-4 w-16 bg-emerald-50 rounded mb-1" />
          <div className="h-2 w-20 bg-gray-50 rounded" />
        </div>
      </div>
    </div>
  );
}

function DeltaChip({ label, positive }: { label: string; positive: boolean }) {
  if (!label || label.includes('shared') || label.includes('Market-wide')) {
    return <span className="text-[10px] text-gray-300 font-medium">{label}</span>;
  }
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
      positive ? 'text-emerald-600' : 'text-red-500'
    }`}>
      {positive ? (
        <svg className="w-2.5 h-2.5 shrink-0" fill="none" viewBox="0 0 10 10">
          <path d="M5 7V3M3 5l2-2 2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg className="w-2.5 h-2.5 shrink-0" fill="none" viewBox="0 0 10 10">
          <path d="M5 3v4M3 5l2 2 2-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {label}
    </span>
  );
}

function MetricRow({ metric, index }: { metric: MarketMetric; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-[1fr_auto_auto] gap-4 items-center py-3.5 border-b border-gray-50 last:border-0 hover:bg-gray-50/60 -mx-6 px-6 transition-colors duration-100"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[12px] font-semibold text-gray-800 truncate">{metric.label}</span>
          <div className="shrink-0">
            <DataSourceBadge
              source={metric.source}
              endpoint={metric.endpoint}
              updatedAt={metric.updatedAt}
              status={metric.status}
              description={metric.description}
              financialLink={metric.financialLink}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400 font-medium truncate">{metric.source}</span>
          <span className="text-gray-200 shrink-0">·</span>
          <span className="text-[10px] text-gray-300 shrink-0">{metric.updatedAt}</span>
        </div>
      </div>

      <div className="text-right w-24">
        <p className="text-[13px] font-bold text-gray-600 tabular-nums">{metric.baselineValue}</p>
        <p className="text-[10px] text-gray-400 mt-0.5">Baseline</p>
      </div>

      <div className="text-right w-28">
        <p className={`text-[13px] font-bold tabular-nums ${
          metric.baselineRaw !== metric.homnoxRaw && metric.deltaPositive
            ? 'text-emerald-600'
            : 'text-gray-600'
        }`}>
          {metric.homnoxValue}
        </p>
        <div className="mt-0.5">
          <DeltaChip label={metric.deltaLabel} positive={metric.deltaPositive} />
        </div>
      </div>
    </motion.div>
  );
}

function RentCompCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-0.5">RentComp Engine</p>
          <p className="text-[11px] text-gray-400">POST /v1/comps · 187ms</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-emerald-500 font-semibold">LIVE</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Est. Rent', value: '$34.80 psf' },
          { label: 'Confidence', value: '94%' },
          { label: 'Comparables', value: '14 leases' },
        ].map((item) => (
          <div key={item.label}>
            <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-1">{item.label}</p>
            <p className="text-[12px] font-bold text-emerald-400 tabular-nums">{item.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t border-emerald-900/30">
        <p className="text-[10px] text-gray-600">Radius: 0.5 mi · 14 verified comp leases · Normalized by Homnox</p>
      </div>
    </motion.div>
  );
}

function ModelLinkPanel() {
  const links = [
    { signal: 'Market Rent', output: 'NOI calculation', delta: '+$1.2M stabilized NOI', color: 'text-emerald-600' },
    { signal: 'Mortgage Rate', output: 'IRR / cost of debt', delta: '6.87% financing floor', color: 'text-sky-600' },
    { signal: 'Inventory Level', output: 'Absorption / stabilization', delta: 'Supply: Moderate constraint', color: 'text-amber-600' },
    { signal: 'Climate Risk Score', output: 'PD / LGD model', delta: '−24pts risk reduction', color: 'text-emerald-600' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
      <div className="px-5 py-4 border-b border-gray-50">
        <p className="text-[11px] font-semibold text-gray-900">Model Integration Map</p>
        <p className="text-[10px] text-gray-400 mt-0.5">How market signals feed financial outputs</p>
      </div>
      <div className="divide-y divide-gray-50">
        {links.map((link) => (
          <div key={link.signal} className="flex items-center gap-3 px-5 py-3">
            <span className="text-[11px] font-medium text-gray-700 w-24 shrink-0 truncate">{link.signal}</span>
            <span className="text-gray-200 text-xs shrink-0">→</span>
            <span className="text-[11px] text-gray-500 flex-1 min-w-0 truncate">{link.output}</span>
            <span className={`text-[11px] font-semibold ${link.color} shrink-0`}>{link.delta}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MarketDataLayer() {
  const { metrics, endpoints, loading, lastFetched, refresh, refreshing } = useMarketData();

  return (
    <section>
      <div className="flex items-center justify-between mb-7 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-px h-6 bg-emerald-500 shrink-0" />
          <div>
            <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Market & Risk Data Layer</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">Live-connected · ZipMarketData · PropData · RentComp · FRED</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 text-[11px] text-gray-400"
            >
              <div className="flex gap-0.5">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1 h-1 rounded-full bg-gray-300"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
              Fetching market data…
            </motion.div>
          ) : (
            <motion.div
              key="loaded"
              initial={{ opacity: 0, x: 4 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1.5"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-semibold text-emerald-700">4 sources connected</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 px-6 py-5" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div className="flex items-center gap-2 mb-6">
            <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
            <div className="h-3 w-32 bg-gray-50 rounded animate-pulse" />
          </div>
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="space-y-5"
          >
            <ApiStatusBar
              endpoints={endpoints}
              lastFetched={lastFetched}
              refreshing={refreshing}
              onRefresh={refresh}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div
                className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 px-6 pt-5 pb-3 overflow-hidden"
                style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
              >
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-50 flex-wrap gap-3">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">ZIP</p>
                      <p className="text-[11px] font-bold text-gray-900">78701</p>
                    </div>
                    <div className="w-px h-8 bg-gray-100" />
                    <div className="text-center">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">Submarket</p>
                      <p className="text-[11px] font-bold text-gray-900">Downtown Austin</p>
                    </div>
                    <div className="hidden md:block w-px h-8 bg-gray-100" />
                    <div className="hidden md:block text-center">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">Asset Class</p>
                      <p className="text-[11px] font-bold text-gray-900">Office B/A-</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-right">
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">Baseline</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider">Homnox</p>
                    </div>
                  </div>
                </div>
                <div>
                  {metrics.map((metric, i) => (
                    <MetricRow key={metric.key} metric={metric} index={i} />
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-5">
                <RentCompCard />
                <ModelLinkPanel />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
