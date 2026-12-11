import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

/**
 * Accessible error alert displaying database or action failure messages with retry.
 */
export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  message,
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-2xl p-4 flex items-start justify-between gap-3"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          size={18}
          className="text-rose-700 dark:text-rose-400 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">
            Something went wrong
          </p>
          <p className="text-xs text-rose-800 dark:text-rose-300 mt-0.5">
            {message}
          </p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-800 dark:text-rose-200 inline-flex items-center gap-1.5 hover:bg-rose-100 dark:hover:bg-rose-900/40 shrink-0 transition-colors"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
};
