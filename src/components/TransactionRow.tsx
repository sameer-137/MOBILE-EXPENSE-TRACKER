import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { Category, Expense } from '../types';
import { formatDisplayDate } from '../utils/date';
import { formatMinorCurrency } from '../utils/money';
import { CategoryIcon } from './CategoryIcon';

interface TransactionRowProps {
  expense: Expense;
  category?: Category;
  onSelect: (expenseId: string) => void;
}

/**
 * Accessible touch-first transaction row displaying category icon, title,
 * clean unboxed metadata separated by interpuncts, and right-aligned tabular currency.
 */
export const TransactionRow: React.FC<TransactionRowProps> = ({
  expense,
  category,
  onSelect,
}) => {
  const categoryName = category?.name ?? 'Uncategorized';
  const categoryColor = category?.color ?? '#64748B';
  const categoryIcon = category?.icon ?? 'tag';
  const isIncome = expense.type === 'income';
  const formattedAmount = formatMinorCurrency(expense.amount, {
    type: expense.type,
    showPlusForIncome: true,
  });

  return (
    <button
      type="button"
      onClick={() => onSelect(expense.id)}
      aria-label={`${expense.title}, ${isIncome ? 'income' : 'expense'} ${formattedAmount}, ${categoryName}, ${formatDisplayDate(expense.date)}`}
      className="w-full min-h-[64px] px-4 py-3 flex items-center gap-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 active:bg-slate-100 dark:active:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
    >
      <CategoryIcon icon={categoryIcon} color={categoryColor} size="md" />

      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
          {expense.title}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate">
          <span className="truncate">{categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{formatDisplayDate(expense.date)}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{expense.paymentMethod}</span>
        </p>
        {expense.note && (
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500 truncate">
            {expense.note}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p
            className={`text-[15px] font-semibold font-mono tabular-nums ${
              isIncome
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {formattedAmount}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {isIncome ? 'Income' : 'Expense'}
          </p>
        </div>
        <ChevronRight
          size={16}
          className="text-slate-400 dark:text-slate-500"
          aria-hidden="true"
        />
      </div>
    </button>
  );
};
