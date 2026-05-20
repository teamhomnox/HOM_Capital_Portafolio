import { useEffect, useRef, useState } from 'react';

interface Options {
  start?: number;
  end: number;
  duration?: number;
  decimals?: number;
  delay?: number;
}

export function useCountUp({ start = 0, end, duration = 1.0, decimals = 0, delay = 0 }: Options) {
  const [value, setValue] = useState(start);
  const frameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const endRef = useRef(end);
  const startRef = useRef(start);

  useEffect(() => {
    endRef.current = end;
    startRef.current = start;

    const run = () => {
      const timer = setTimeout(() => {
        const begin = (startTimeRef.current = performance.now());
        const from = startRef.current;
        const to = endRef.current;

        const step = (now: number) => {
          const elapsed = now - begin;
          const progress = Math.min(elapsed / (duration * 1000), 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = from + (to - from) * eased;
          setValue(parseFloat(current.toFixed(decimals)));
          if (progress < 1) {
            frameRef.current = requestAnimationFrame(step);
          }
        };

        frameRef.current = requestAnimationFrame(step);
      }, delay * 1000);

      return () => {
        clearTimeout(timer);
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
      };
    };

    const cleanup = run();
    return cleanup;
  }, [end, start, duration, decimals, delay]);

  return value;
}
