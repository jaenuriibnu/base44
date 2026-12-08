import { useEffect, useRef, useState } from "react";

/**
 * Menghitung sisa umur ide di sisi klien, supaya angkanya terus turun
 * di antara dua pengambilan data dari server.
 */
export function useLiveLife(idea) {
  const [now, setNow] = useState(() => Date.now());
  const baseline = useRef({ at: Date.now(), hours: idea?.lifeRemainingHours ?? 0 });

  useEffect(() => {
    baseline.current = { at: Date.now(), hours: idea?.lifeRemainingHours ?? 0 };
    setNow(Date.now());
  }, [idea?.id, idea?.lifeRemainingHours, idea?.status]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const total = idea?.lifeTotalHours ?? 0;
  const base = baseline.current;
  const elapsedHours = (now - base.at) / 3600000;
  const remaining = idea?.status === "dead" ? 0 : Math.max(0, base.hours - elapsedHours);
  const percent = total > 0 ? Math.max(0, Math.min(100, (remaining / total) * 100)) : 0;

  return { remaining, percent };
}
