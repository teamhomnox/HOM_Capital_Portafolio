import { motion } from 'framer-motion';
import { ApiEndpoint } from '../data/marketData';

interface Props {
  endpoints: ApiEndpoint[];
  lastFetched: string | null;
  refreshing: boolean;
  onRefresh: () => void;
}

export default function ApiStatusBar({ endpoints, lastFetched, refreshing, onRefresh }: Props) {
  return (
    <div className="bg-[#0a0a0a] rounded-xl border border-gray-800/50 px-5 py-3 flex items-center justify-between flex-wrap gap-3">
      <div className="flex items-center gap-5 flex-wrap">
        {endpoints.map((ep) => (
          <div key={ep.name} className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${ep.status === 'ok' ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <span className="text-[11px] font-semibold text-gray-400">{ep.name}</span>
            <span className="text-[10px] text-gray-700 font-mono">{ep.latency}ms</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        {lastFetched && (
          <span className="text-[10px] text-gray-700">Fetched {lastFetched}</span>
        )}
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-gray-300 transition-colors duration-150 disabled:opacity-50"
        >
          <motion.svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 16 16"
            animate={refreshing ? { rotate: 360 } : { rotate: 0 }}
            transition={refreshing ? { duration: 1, repeat: Infinity, ease: 'linear' } : {}}
          >
            <path d="M13.5 8A5.5 5.5 0 1 1 8 2.5a5.5 5.5 0 0 1 4 1.72M13.5 2v3h-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
    </div>
  );
}
