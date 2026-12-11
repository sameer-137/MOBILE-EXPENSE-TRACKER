import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface StackHeaderProps {
  title: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}

/**
 * Top bar for pushed stack screens (Add/Edit Expense, Expense Details)
 * with a 44x44px back hitbox and optional contextual right action.
 */
export const StackHeader: React.FC<StackHeaderProps> = ({
  title,
  onBack,
  rightSlot,
}) => {
  return (
    <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-3xl mx-auto h-full flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="min-w-[44px] min-h-[44px] -ml-1 px-2 inline-flex items-center gap-1.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <ArrowLeft size={19} aria-hidden="true" />
          <span className="hidden sm:inline">Back</span>
        </button>

        <h1 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100 truncate">
          {title}
        </h1>

        <div className="min-w-[44px] flex items-center justify-end">
          {rightSlot}
        </div>
      </div>
    </header>
  );
};
