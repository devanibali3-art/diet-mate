import React from "react";

interface RingProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  colorClass: string;
  trackClass?: string;
  size?: number;
}

export const MacroRing: React.FC<RingProps> = ({
  label,
  current,
  target,
  unit,
  colorClass,
  trackClass = "stroke-stone-200 dark:stroke-zinc-800",
  size = 86,
}) => {
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = target > 0 ? Math.min(1, Math.max(0, current / target)) : 0;
  const offset = circumference - ratio * circumference;
  const pct = target > 0 ? Math.round((current / target) * 100) : 0;

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            strokeWidth={strokeWidth}
            className={trackClass}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${colorClass} transition-all duration-300`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-sm font-bold tabular-nums text-stone-900 dark:text-zinc-100 leading-none">
            {current}
          </span>
          <span className="text-[11px] tabular-nums text-stone-500 dark:text-zinc-400 mt-0.5">
            / {target}
            {unit}
          </span>
        </div>
      </div>
      <span className="mt-2 text-xs font-medium text-stone-700 dark:text-zinc-300">
        {label}
      </span>
      <span className="text-[11px] tabular-nums text-stone-500 dark:text-zinc-400">
        {pct}%
      </span>
    </div>
  );
};
