import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { EmptyState } from '../components/EmptyState';
import { SummaryCard } from '../components/SummaryCard';
import { useAppStore } from '../store/AppContext';
import type { TransactionType } from '../types';
import {
  calculateBudgetStatuses,
  calculateCategoryBreakdown,
  calculateMonthlyTotals,
} from '../utils/calculations';
import {
  formatDisplayDate,
  formatMonthLabel,
  shiftMonthKey,
} from '../utils/date';
import { formatMinorCurrency } from '../utils/money';

interface ReportsScreenProps {
  onOpenBudgetModal: (categoryId?: string) => void;
}

/**
 * Monthly analytics screen providing category percentage breakdowns,
 * monthly budget vs actual tracking, and daily totals within the selected month.
 */
export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  onOpenBudgetModal,
}) => {
  const {
    state: { expenses, categories, budgets, reportMonth },
    setReportMonth,
  } = useAppStore();

  const [breakdownType, setBreakdownType] =
    useState<TransactionType>('expense');

  const monthExpenses = useMemo(
    () => expenses.filter((e) => e.date.startsWith(`${reportMonth}-`)),
    [expenses, reportMonth]
  );

  const monthTotals = useMemo(
    () => calculateMonthlyTotals(expenses, reportMonth),
    [expenses, reportMonth]
  );

  const breakdown = useMemo(
    () => calculateCategoryBreakdown(monthExpenses, categories, breakdownType),
    [monthExpenses, categories, breakdownType]
  );

  const budgetStatuses = useMemo(
    () => calculateBudgetStatuses(budgets, expenses, categories, reportMonth),
    [budgets, expenses, categories, reportMonth]
  );

  const dailyRollups = useMemo(() => {
    const byDate = new Map<
      string,
      { date: string; expense: number; income: number; count: number }
    >();

    for (const item of monthExpenses) {
      const existing = byDate.get(item.date) ?? {
        date: item.date,
        expense: 0,
        income: 0,
        count: 0,
      };
      if (item.type === 'expense') {
        existing.expense += item.amount;
      } else {
        existing.income += item.amount;
      }
      existing.count += 1;
      byDate.set(item.date, existing);
    }

    return Array.from(byDate.values()).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }, [monthExpenses]);

  const savingsRate =
    monthTotals.totalIncome > 0
      ? Math.round(
          ((monthTotals.totalIncome - monthTotals.totalExpenses) /
            monthTotals.totalIncome) *
            1000
        ) / 10
      : null;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setReportMonth(shiftMonthKey(reportMonth, -1))}
          aria-label="Previous month"
          className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>

        <div className="text-center">
          <h2 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
            {formatMonthLabel(reportMonth)}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {monthTotals.transactionCount} transactions
            {savingsRate !== null ? ` · Savings rate ${savingsRate}%` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReportMonth(shiftMonthKey(reportMonth, 1))}
          aria-label="Next month"
          className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          label="Monthly Income"
          value={formatMinorCurrency(monthTotals.totalIncome)}
          tone="positive"
        />
        <SummaryCard
          label="Monthly Expenses"
          value={formatMinorCurrency(monthTotals.totalExpenses)}
          tone="negative"
        />
        <SummaryCard
          label="Net Balance"
          value={formatMinorCurrency(monthTotals.netBalance)}
          tone={
            monthTotals.netBalance > 0
              ? 'positive'
              : monthTotals.netBalance < 0
                ? 'negative'
                : 'neutral'
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          aria-label="Category breakdown"
          className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
              Category Breakdown
            </h3>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(['expense', 'income'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBreakdownType(t)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    breakdownType === t
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {breakdown.length === 0 ? (
            <EmptyState
              title={`No ${breakdownType} data`}
              description={`No ${breakdownType} entries were recorded for ${formatMonthLabel(reportMonth)}.`}
            />
          ) : (
            <div className="space-y-4">
              {breakdown.map((item) => (
                <div key={item.categoryId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CategoryIcon
                        icon={item.icon}
                        color={item.color}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.categoryName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.transactionCount}{' '}
                          {item.transactionCount === 1 ? 'entry' : 'entries'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {formatMinorCurrency(item.totalAmount)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, item.percentage)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section
          aria-label="Monthly budget tracking"
          className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
              Budget Performance
            </h3>
            <button
              type="button"
              onClick={() => onOpenBudgetModal()}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus size={14} aria-hidden="true" />
              Manage Budget
            </button>
          </div>

          {budgetStatuses.length === 0 ? (
            <EmptyState
              title="No budgets for this month"
              description="Assign optional monthly spending caps per category to monitor remaining headroom."
              actionLabel="Set Category Budget"
              onAction={() => onOpenBudgetModal()}
            />
          ) : (
            <div className="space-y-4">
              {budgetStatuses.map((b) => {
                const clampedPct = Math.min(100, Math.max(0, b.percentUsed));
                const barClass =
                  b.status === 'over'
                    ? 'bg-rose-600'
                    : b.status === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-teal-600';

                return (
                  <button
                    key={b.budgetId}
                    type="button"
                    onClick={() => onOpenBudgetModal(b.categoryId)}
                    className="w-full text-left p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CategoryIcon
                          icon={b.categoryIcon}
                          color={b.categoryColor}
                          size="sm"
                        />
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {b.categoryName}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-semibold font-mono tabular-nums ${
                          b.status === 'over'
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {b.status === 'over'
                          ? `Over budget · ${formatMinorCurrency(Math.abs(b.remainingAmount))}`
                          : `Remaining · ${formatMinorCurrency(b.remainingAmount)}`}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barClass}`}
                        style={{ width: `${clampedPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>Spent: {formatMinorCurrency(b.spentAmount)}</span>
                      <span>
                        Limit: {formatMinorCurrency(b.limitAmount)} (
                        {b.percentUsed.toFixed(0)}%)
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section
        aria-label="Daily totals in month"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
            Daily Totals
          </h3>
        </div>
        {dailyRollups.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No daily activity recorded in {formatMonthLabel(reportMonth)}.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {dailyRollups.map((day) => (
              <div
                key={day.date}
                className="px-5 py-3.5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {formatDisplayDate(day.date)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {day.date} · {day.count}{' '}
                    {day.count === 1 ? 'entry' : 'entries'}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums text-xs sm:text-sm space-y-0.5">
                  {day.income > 0 && (
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {formatMinorCurrency(day.income, {
                        type: 'income',
                        showPlusForIncome: true,
                      })}
                    </p>
                  )}
                  {day.expense > 0 && (
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {formatMinorCurrency(day.expense, { type: 'expense' })}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
