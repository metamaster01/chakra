'use client';
import { useEffect, useState } from 'react';

export default function CountdownTimer({ endAt }: { endAt: string }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const tick = () => {
      const diff = new Date(endAt).getTime() - Date.now();
      if (diff <= 0) {
        setTime('Offer ended');
        return;
      }

      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      setTime(`${h}h ${m}m ${s}s`);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [endAt]);

  return (
    <div className="text-sm font-medium text-rose-600 mt-2">
      ⏳ {time}
    </div>
  );
}
