import { useState } from 'react';
import { DataStatus } from '../data/marketData';

interface Props {
  source: string;
  endpoint: string;
  updatedAt: string;
  status: DataStatus;
  description: string;
  financialLink: string;
}

const statusConfig: Record<DataStatus, { dot: string; label: string }> = {
  live: { dot: 'bg-emerald-400', label: 'Live' },
  cached: { dot: 'bg-amber-400', label: 'Cached' },
  stale: { dot: 'bg-red-400', label: 'Stale' },
};

export default function DataSourceBadge({ source, endpoint, updatedAt, status, description, financialLink }: Props) {
  const [open, setOpen] = useState(false);
  const cfg = statusConfig[status];

  return (
    <div className="relative inline-block">
      <button
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors duration-150"
      >
        <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
        <span className="text-[10px] font-semibold text-gray-500">Verified</span>
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-50 mb-2 pointer-events-none w-64">
          <div className="bg-gray-950 rounded-xl border border-gray-800 p-4 shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
              <span className="text-[11px] font-semibold text-white">{source.split(' ·')[0]}</span>
              <span className="text-[10px] text-gray-600 ml-auto">{cfg.label}</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[10px] text-gray-600">Endpoint</span>
                <span className="text-[10px] text-gray-400 font-mono">{endpoint}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] text-gray-600">Updated</span>
                <span className="text-[10px] text-gray-400">{updatedAt}</span>
              </div>
            </div>
            <p className="text-[10px] text-gray-500 mt-3 leading-relaxed">{description}</p>
            <div className="mt-3 pt-3 border-t border-gray-800">
              <p className="text-[10px] text-emerald-600 font-medium">{financialLink}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
