import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

const HOLD_DURATION_MS = 1500;

interface HoldSosButtonProps {
  label: string;
  holdingLabel: string;
  disabled?: boolean;
  onTrigger: () => void;
}

export function HoldSosButton({
  label,
  holdingLabel,
  disabled = false,
  onTrigger,
}: HoldSosButtonProps) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const triggeredRef = useRef(false);

  const stopHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const beginHold = () => {
    if (disabled || holding) return;
    triggeredRef.current = false;
    setHolding(true);
    startTimeRef.current = performance.now();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(15);
    }

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const ratio = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(ratio);

      if (ratio >= 1 && !triggeredRef.current) {
        triggeredRef.current = true;
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate?.([45, 30, 90]);
        }
        stopHold();
        onTrigger();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <svg
        className="w-56 h-56 -rotate-90 pointer-events-none"
        viewBox="0 0 208 208"
        aria-hidden="true"
      >
        <circle
          cx="104"
          cy="104"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx="104"
          cy="104"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="text-red-600 dark:text-red-500 transition-opacity"
        />
      </svg>

      <button
        type="button"
        disabled={disabled}
        onPointerDown={beginHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            beginHold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            stopHold();
          }
        }}
        aria-label={label}
        className={`absolute w-44 h-44 rounded-full flex flex-col items-center justify-center gap-2 text-white shadow-lg transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/40 cursor-pointer touch-none ${
          holding
            ? 'bg-red-700 scale-95 shadow-red-600/30'
            : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
        } disabled:opacity-50`}
      >
        <ShieldAlert className="w-9 h-9" />
        <span className="text-sm font-bold tracking-wide px-3 text-center leading-tight">
          {holding ? holdingLabel : label}
        </span>
        {holding && (
          <span className="font-mono text-xs tabular-nums opacity-90">
            {Math.round(progress * 100)}%
          </span>
        )}
      </button>
    </div>
  );
}

interface HoldSafeButtonProps {
  label: string;
  disabled?: boolean;
  onConfirmSafe: () => void;
}

export function HoldSafeButton({ label, disabled = false, onConfirmSafe }: HoldSafeButtonProps) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const triggeredRef = useRef(false);

  const stopHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const beginHold = () => {
    if (disabled || holding) return;
    triggeredRef.current = false;
    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const ratio = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(ratio);

      if (ratio >= 1 && !triggeredRef.current) {
        triggeredRef.current = true;
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate?.(40);
        }
        stopHold();
        onConfirmSafe();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={beginHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          beginHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          stopHold();
        }
      }}
      className="relative overflow-hidden w-full min-h-[52px] px-5 rounded-xl border border-emerald-600/30 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 font-semibold text-sm flex items-center justify-center gap-2.5 select-none touch-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-emerald-600 dark:bg-emerald-500 origin-left pointer-events-none opacity-25"
        style={{ transform: `scaleX(${progress})` }}
      />
      <ShieldCheck className="w-5 h-5 relative z-10 text-emerald-700 dark:text-emerald-400" />
      <span className="relative z-10">
        {holding ? `${Math.round(progress * 100)}% — ${label}` : label}
      </span>
    </button>
  );
}
