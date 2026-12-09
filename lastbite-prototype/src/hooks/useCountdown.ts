import { useEffect, useState } from 'react';

export interface CountdownState {
  isExpired: boolean;
  label: string;
  isUrgent: boolean; // <= 60 minutes remaining
  totalSeconds: number;
}

export function useCountdown(targetIso: string): CountdownState {
  const compute = (): CountdownState => {
    const diffMs = new Date(targetIso).getTime() - Date.now();
    if (isNaN(diffMs) || diffMs <= 0) {
      return { isExpired: true, label: 'Waktu Habis', isUrgent: false, totalSeconds: 0 };
    }
    const totalSeconds = Math.floor(diffMs / 1000);
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      isExpired: false,
      label: hrs > 0 ? `${hrs}j ${pad(mins)}m ${pad(secs)}d` : `${pad(mins)}m ${pad(secs)}d`,
      isUrgent: totalSeconds <= 3600,
      totalSeconds,
    };
  };

  const [state, setState] = useState<CountdownState>(compute);

  useEffect(() => {
    setState(compute());
    const id = setInterval(() => setState(compute()), 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return state;
}
