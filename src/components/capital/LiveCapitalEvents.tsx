import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ArrowLeftRight, Shield, Banknote, Umbrella, Target } from 'lucide-react';
import { AllocationRow, formatMoney } from '../../lib/capitalAllocation';

type EventKind = 'reallocation' | 'risk' | 'refi' | 'insurance' | 'target';

type CapitalEvent = {
  id: string;
  kind: EventKind;
  title: string;
  detail: string;
  amount?: string;
  time: string;
};

const iconMap: Record<EventKind, typeof Activity> = {
  reallocation: ArrowLeftRight,
  risk: Shield,
  refi: Banknote,
  insurance: Umbrella,
  target: Target,
};

const kindColor: Record<EventKind, string> = {
  reallocation: 'text-emerald-600',
  risk: 'text-amber-600',
  refi: 'text-blue-600',
  insurance: 'text-gray-700',
  target: 'text-emerald-700',
};

type Props = { rows: AllocationRow[] };

function generateEvent(rows: AllocationRow[], idx: number): CapitalEvent {
  const time = new Date().toLocaleTimeString('en-US', { hour12: false });
  const a = rows[idx % rows.length];
  const b = rows[(idx + 2) % rows.length];
  if (!a) {
    return {
      id: `e-${Date.now()}`,
      kind: 'target',
      title: 'Portfolio target re-scored',
      detail: 'Blended IRR path confirmed',
      time,
    };
  }
  const moved = a.capital * 0.06;
  const bps = Math.round(25 + ((idx * 13) % 40));
  const refiDebt = a.capital * (a.asset.debtRatio / 100);
  const refiValue = refiDebt * (bps / 10000) * 5;
  const insuranceAnnual = a.capital * 0.0004;
  const riskRelease = a.capital * 0.08;
  const irrBps = a.irrUpliftBps;
  const lockedValue = a.capital;
  const pool: CapitalEvent[] = [
    {
      id: `e-${Date.now()}-r`,
      kind: 'reallocation',
      title: `Capital reallocated: ${formatMoney(moved)} moved from ${a.asset.name} → ${b?.asset.name || a.asset.name}`,
      detail: `Rebalance driven by IRR-risk surface → +${irrBps}bps expected IRR`,
      amount: `+${formatMoney(moved * (irrBps / 10000) * 5)} value impact`,
      time,
    },
    {
      id: `e-${Date.now()}-k`,
      kind: 'risk',
      title: 'Risk threshold triggered',
      detail: `Exposure reduced in ${a.asset.region} ${a.asset.type} → ${formatMoney(riskRelease)} redirected`,
      amount: `−${formatMoney(a.capital * (a.baseExpectedLoss - a.expectedLoss) / 100)} downside`,
      time,
    },
    {
      id: `e-${Date.now()}-f`,
      kind: 'refi',
      title: `Refinancing optimized → −${bps}bps`,
      detail: `Debt cost improved on ${a.asset.name}`,
      amount: `+${formatMoney(refiValue)} value impact`,
      time,
    },
    {
      id: `e-${Date.now()}-i`,
      kind: 'insurance',
      title: `Insurance repricing applied → −${formatMoney(insuranceAnnual)} annual cost`,
      detail: 'Portfolio loss profile improved',
      amount: `+${formatMoney(insuranceAnnual * 5)} over hold`,
      time,
    },
    {
      id: `e-${Date.now()}-t`,
      kind: 'target',
      title: `Target exposure locked at ${a.weightPct.toFixed(1)}%`,
      detail: `${a.asset.type} capped at committee limit → ${formatMoney(lockedValue)} committed`,
      amount: `risk ${a.baseRiskScore} → ${a.riskScore}`,
      time,
    },
  ];
  return pool[idx % pool.length];
}

export default function LiveCapitalEvents({ rows }: Props) {
  const [events, setEvents] = useState<CapitalEvent[]>([]);

  useEffect(() => {
    setEvents(
      Array.from({ length: 5 }, (_, i) => ({
        ...generateEvent(rows, i),
        id: `seed-${i}`,
        time: new Date(Date.now() - i * 27000).toLocaleTimeString('en-US', { hour12: false }),
      }))
    );
  }, [rows]);

  useEffect(() => {
    let tick = 0;
    const interval = setInterval(() => {
      tick += 1;
      const next = generateEvent(rows, tick + 3);
      setEvents((prev) => [{ ...next, id: `live-${Date.now()}` }, ...prev.slice(0, 6)]);
    }, 5500);
    return () => clearInterval(interval);
  }, [rows]);

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <div>
            <p className="text-[11px] font-semibold text-gray-700">Live Capital Events</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Portfolio-level verified activity</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-[0.14em]">
            Active
          </span>
        </div>
      </div>
      <div className="divide-y divide-gray-50">
        <AnimatePresence initial={false}>
          {events.map((e) => {
            const Icon = iconMap[e.kind];
            return (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-12 gap-4 px-6 py-3 items-center hover:bg-gray-50/40"
              >
                <div className="col-span-12 md:col-span-7 flex items-center gap-3 min-w-0">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${kindColor[e.kind]}`} strokeWidth={2.5} />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-gray-900 truncate">{e.title}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5 truncate">{e.detail}</p>
                  </div>
                </div>
                <div className="col-span-8 md:col-span-3 text-right md:text-left">
                  {e.amount && (
                    <span className="inline-block text-[11px] font-semibold text-emerald-700 tabular-nums">
                      {e.amount}
                    </span>
                  )}
                </div>
                <div className="col-span-4 md:col-span-2 text-right text-[10px] font-mono text-gray-400 tabular-nums">
                  {e.time}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
