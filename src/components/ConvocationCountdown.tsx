'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Sparkles } from 'lucide-react';

interface ConvocationCountdownProps {
  targetDateStr?: string | null; // E.g. '2026-10-15T09:00:00'
}

export function ConvocationCountdown({ targetDateStr }: ConvocationCountdownProps) {
  // Compute target date dynamically based on student's session date string
  const targetDate = React.useMemo(() => {
    if (targetDateStr) {
      const parsed = new Date(targetDateStr);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date('2026-10-15T09:00:00');
  }, [targetDateStr]);

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPassed: false,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = targetDate.getTime() - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isPassed: false });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (timeLeft.isPassed) {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold shadow-xs">
        <Sparkles className="h-4 w-4 animate-spin text-emerald-400" />
        <span>Today is Convocation Day! 🎓 Welcome to the Grand Stage!</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3">
      <div className="flex items-center gap-1.5 text-amber-500 dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
        <Clock className="h-3.5 w-3.5 animate-pulse text-amber-500" />
        <span>Ceremony Countdown:</span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <div className="flex flex-col items-center justify-center p-2 min-w-[54px] bg-slate-900/60 dark:bg-slate-950/80 border border-amber-500/30 rounded-xl backdrop-blur-md shadow-xs">
          <span className="text-base font-extrabold text-amber-500 dark:text-amber-400 tabular-nums leading-none">
            {String(timeLeft.days).padStart(2, '0')}
          </span>
          <span className="text-[9px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider mt-0.5">
            Days
          </span>
        </div>

        <div className="flex flex-col items-center justify-center p-2 min-w-[54px] bg-slate-900/60 dark:bg-slate-950/80 border border-amber-500/30 rounded-xl backdrop-blur-md shadow-xs">
          <span className="text-base font-extrabold text-amber-500 dark:text-amber-400 tabular-nums leading-none">
            {String(timeLeft.hours).padStart(2, '0')}
          </span>
          <span className="text-[9px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider mt-0.5">
            Hours
          </span>
        </div>

        <div className="flex flex-col items-center justify-center p-2 min-w-[54px] bg-slate-900/60 dark:bg-slate-950/80 border border-amber-500/30 rounded-xl backdrop-blur-md shadow-xs">
          <span className="text-base font-extrabold text-amber-500 dark:text-amber-400 tabular-nums leading-none">
            {String(timeLeft.minutes).padStart(2, '0')}
          </span>
          <span className="text-[9px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider mt-0.5">
            Mins
          </span>
        </div>

        <div className="flex flex-col items-center justify-center p-2 min-w-[54px] bg-slate-900/60 dark:bg-slate-950/80 border border-amber-500/30 rounded-xl backdrop-blur-md shadow-xs">
          <span className="text-base font-extrabold text-amber-400 dark:text-amber-300 animate-pulse tabular-nums leading-none">
            {String(timeLeft.seconds).padStart(2, '0')}
          </span>
          <span className="text-[9px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider mt-0.5">
            Secs
          </span>
        </div>
      </div>
    </div>
  );
}
