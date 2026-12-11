import React from 'react';

interface SummaryCardProps {
  label: string;
  value: string;
  sublabel?: string;
  tone?: 'neutral' | 'positive' | 'negative';
}

/**
 * Clean single-elevation summary metric card with tabular figures.
 */
export const SummaryCard: React.FC<SummaryCardProps> = ({
  label,
  value,
  sublabel,
  tone = 'neutral',
}) => {
  const valueToneClass =
    tone === 'positive'
      ? 'text-emerald-700 dark:text-emerald-400'
      : tone === 'negative'
        ? 'text-rose-700 dark:text-rose-400'
        : 'text-slate-900 dark:text-slate-100';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p
        className={`mt-1.5 text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight ${valueToneClass}`}
      >
        {value}
      </p>
      {sublabel && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
          {sublabel}
        </p>
      )}
    </div>
  );
};
