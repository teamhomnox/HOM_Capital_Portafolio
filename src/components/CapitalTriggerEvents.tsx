import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Banknote,
  CheckCircle2,
  CircleDashed,
  PauseCircle,
  ArrowRight,
  Activity,
} from 'lucide-react';

type TriggerStatus = 'verified' | 'pending' | 'hold';

type Trigger = {
  id: string;
  event: string;
  module: string;
  consequence: string;
  consequenceAmount?: string;
  direction: 'release' | 'hold' | 'reprice';
  status: TriggerStatus;
  time: string;
};

const seedTriggers: Trigger[] = [
  {
    id: 't1',
    event: 'Construction milestone #6 verified',
    module: 'Execution Layer',
    consequence: 'Release next capital tranche',
    consequenceAmount: '+$12.5M',
    direction: 'release',
    status: 'verified',
    time: '14:21:08',
  },
  {
    id: 't2',
    event: 'Risk score improved 54 → 42',
    module: 'Risk Intelligence',
    consequence: 'Insurance repricing triggered',
    consequenceAmount: '-$184K/yr',
    direction: 'reprice',
    status: 'verified',
    time: '14:08:42',
  },
  {
    id: 't3',
    event: 'Compliance attestation cleared',
    module: 'Compliance Module',
    consequence: 'Reserve released to operating',
    consequenceAmount: '+$2.1M',
    direction: 'release',
    status: 'verified',
    time: '13:56:17',
  },
  {
    id: 't4',
    event: 'Delivery delay detected on Phase 2',
    module: 'Schedule Monitor',
    consequence: 'Capital hold placed on tranche 4',
    consequenceAmount: 'HOLD $6.8M',
    direction: 'hold',
    status: 'hold',
    time: '13:42:59',
  },
  {
    id: 't5',
    event: 'Lease-up crossed 70% threshold',
    module: 'Asset Intelligence',
    consequence: 'Refinance readiness increased',
    consequenceAmount: 'Stabilization -2 mo',
    direction: 'release',
    status: 'verified',
    time: '13:31:04',
  },
  {
    id: 't6',
    event: 'Tenant covenant breach alert',
    module: 'Lease Intelligence',
    consequence: 'Reserve top-up flagged',
    consequenceAmount: 'Pending review',
    direction: 'hold',
    status: 'pending',
    time: '13:18:30',
  },
];

const statusMeta: Record<TriggerStatus, { icon: typeof CheckCircle2; label: string; color: string; dot: string }> = {
  verified: { icon: CheckCircle2, label: 'Verified', color: 'text-emerald-600', dot: 'bg-emerald-500' },
  pending: { icon: CircleDashed, label: 'Pending', color: 'text-blue-600', dot: 'bg-blue-500' },
  hold: { icon: PauseCircle, label: 'Hold', color: 'text-rose-600', dot: 'bg-rose-500' },
};

const directionStyles: Record<Trigger['direction'], string> = {
  release: 'text-emerald-700 bg-emerald-50 border-emerald-100',
  hold: 'text-rose-700 bg-rose-50 border-rose-100',
  reprice: 'text-blue-700 bg-blue-50 border-blue-100',
};

export default function CapitalTriggerEvents() {
  const [triggers, setTriggers] = useState<Trigger[]>(seedTriggers);

  useEffect(() => {
    const interval = setInterval(() => {
      const t = new Date().toLocaleTimeString('en-US', { hour12: false });
      const pool = seedTriggers;
      const next = pool[Math.floor(Math.random() * pool.length)];
      setTriggers((prev) => [{ ...next, id: `live-${Date.now()}`, time: t }, ...prev.slice(0, 7)]);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Banknote className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <div>
            <p className="text-[11px] font-semibold text-gray-700">Capital Trigger Events</p>
            <p className="text-[10px] text-gray-400 mt-0.5">
              Verified execution events with linked capital consequences
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Activity className="w-3 h-3 text-emerald-500" strokeWidth={2.5} />
          <span className="text-[10px] font-semibold text-emerald-600 tracking-[0.14em] uppercase">
            Live link to Event Stream
          </span>
        </div>
      </div>

      <div className="divide-y divide-gray-50">
        <AnimatePresence initial={false}>
          {triggers.map((t) => {
            const meta = statusMeta[t.status];
            const Icon = meta.icon;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-12 gap-4 px-6 py-3.5 items-center hover:bg-gray-50/60 transition-colors"
              >
                <div className="col-span-12 md:col-span-5 flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <Icon className={`w-3.5 h-3.5 ${meta.color}`} strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-gray-900 truncate">{t.event}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{t.module}</p>
                  </div>
                </div>

                <div className="col-span-8 md:col-span-4 flex items-center gap-2 min-w-0">
                  <ArrowRight className="w-3 h-3 text-gray-300 shrink-0" strokeWidth={2} />
                  <div className="min-w-0">
                    <p className="text-[12px] text-gray-700 truncate">{t.consequence}</p>
                    {t.consequenceAmount && (
                      <span
                        className={`inline-block mt-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded border tabular-nums ${directionStyles[t.direction]}`}
                      >
                        {t.consequenceAmount}
                      </span>
                    )}
                  </div>
                </div>

                <div className="col-span-4 md:col-span-3 flex items-center justify-end gap-3">
                  <span className="text-[10px] font-mono tabular-nums text-gray-400">{t.time}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${meta.color}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                    {meta.label}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
