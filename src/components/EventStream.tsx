import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { verifiedEvents } from '../data/mockData';

const severityConfig: Record<string, { dot: string; bg: string; border: string; text: string; impact: string }> = {
  positive: {
    dot: 'bg-emerald-400',
    bg: 'bg-emerald-950/60',
    border: 'border-emerald-900/60',
    text: 'text-emerald-300',
    impact: 'text-emerald-400',
  },
  neutral: {
    dot: 'bg-blue-400',
    bg: 'bg-blue-950/30',
    border: 'border-blue-900/40',
    text: 'text-blue-300',
    impact: 'text-blue-400',
  },
};

type EventEntry = (typeof verifiedEvents)[0] & { key: string; isNew: boolean };

export default function EventStream() {
  const [events, setEvents] = useState<EventEntry[]>(
    verifiedEvents.slice(0, 4).map((e) => ({
      ...e,
      key: `${e.id}-init`,
      isNew: false,
    }))
  );
  const tickRef = useRef(0);
  const [eventCount, setEventCount] = useState(23);
  const [livePulse, setLivePulse] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current += 1;
      const idx = tickRef.current % verifiedEvents.length;
      const newEvent = verifiedEvents[idx];
      const time = new Date().toLocaleTimeString('en-US', { hour12: false });

      setEventCount((c) => c + 1);
      setLivePulse(true);
      setTimeout(() => setLivePulse(false), 600);

      setEvents((prev) => [
        { ...newEvent, time, key: `${newEvent.id}-${tickRef.current}`, isNew: true },
        ...prev.slice(0, 4).map((e) => ({ ...e, isNew: false })),
      ]);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#0a0a0a] rounded-2xl overflow-hidden flex flex-col h-full border border-gray-800/50">
      <div className="px-5 py-4 border-b border-gray-800/60 flex items-center justify-between">
        <div className="min-w-0">
          <h3 className="text-[13px] font-semibold text-white tracking-tight truncate">Verified Event Stream</h3>
          <p className="text-[10px] text-gray-600 mt-0.5 tracking-wide uppercase">Evidence layer · Real-time</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <AnimatePresence mode="wait">
              <motion.p
                key={eventCount}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="text-[11px] font-bold text-white tabular-nums"
              >
                {eventCount}
              </motion.p>
            </AnimatePresence>
            <p className="text-[9px] text-gray-600 uppercase tracking-wider">verified</p>
          </div>
          <div className="h-6 w-px bg-gray-800" />
          <div className="flex items-center gap-1.5">
            <div className="relative w-3 h-3 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 relative z-10" />
              <motion.div
                animate={{ scale: [1, 2.2, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full bg-emerald-500"
              />
              {livePulse && (
                <motion.div
                  initial={{ scale: 1, opacity: 0.7 }}
                  animate={{ scale: 3, opacity: 0 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full bg-emerald-400"
                />
              )}
            </div>
            <motion.span
              animate={livePulse ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="text-[10px] font-semibold text-emerald-500 tracking-widest"
            >
              LIVE
            </motion.span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-4 py-4 space-y-2.5">
        <AnimatePresence initial={false}>
          {events.map((event, idx) => {
            const config = severityConfig[event.severity] || severityConfig.neutral;
            return (
              <motion.div
                key={event.key}
                initial={{ opacity: 0, y: -22, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94, y: 6, transition: { duration: 0.18 } }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className={`rounded-xl border px-4 py-3 relative overflow-hidden ${
                  event.isNew
                    ? `${config.bg} ${config.border}`
                    : 'bg-gray-900/60 border-gray-800/50'
                }`}
              >
                {event.isNew && idx === 0 && (
                  <motion.div
                    initial={{ x: '-100%', opacity: 0.5 }}
                    animate={{ x: '200%', opacity: 0 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.07) 50%, transparent 100%)' }}
                  />
                )}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <motion.div
                      animate={event.isNew && idx === 0
                        ? { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }
                        : {}
                      }
                      transition={{ duration: 0.7, ease: 'easeOut' }}
                      className={`w-1.5 h-1.5 rounded-full shrink-0 mt-0.5 ${
                        event.isNew ? config.dot : 'bg-gray-600'
                      }`}
                    />
                    <span className={`text-[11px] font-semibold truncate ${
                      event.isNew ? config.text : 'text-gray-400'
                    }`}>
                      {event.event}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-700 tabular-nums font-mono shrink-0">
                    {event.time}
                  </span>
                </div>
                <div className="flex items-center justify-between pl-3.5">
                  <span className="text-[10px] text-gray-600 truncate mr-2">{event.subsystem}</span>
                  <span className={`text-[11px] font-semibold shrink-0 ${
                    event.isNew ? config.impact : 'text-gray-600'
                  }`}>
                    {event.impact}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="px-5 py-3 border-t border-gray-800/60 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="w-1 h-1 rounded-full bg-emerald-700" />
          <span className="text-[10px] text-gray-600">Evidence-based execution</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-emerald-700 font-semibold">97%</span>
          <span className="text-[10px] text-gray-700">confidence</span>
        </div>
      </div>
    </div>
  );
}
