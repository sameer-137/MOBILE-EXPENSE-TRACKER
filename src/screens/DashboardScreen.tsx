import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { EmptyState } from '../components/EmptyState';
import { SummaryCard } from '../components/SummaryCard';
import { TransactionRow } from '../components/TransactionRow';
import { useAppStore } from '../store/AppContext';
import { useDashboardMetrics } from '../store/selectors';
import type { TransactionType } from '../types';
import { formatMonthLabel } from '../utils/date';
import { formatMinorCurrency } from '../utils/money';

interface DashboardScreenProps {
  onOpenAdd: (defaultType?: TransactionType) => void;
  onSelectExpense: (expenseId: string) => void;
  onViewAllExpenses: () => void;
  onOpenBudgetModal: () => void;
}

/**
 * Primary overview screen showing daily and monthly totals,
 * a 7-day cashflow chart, monthly budget progress, and recent entries.
 */
export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onOpenAdd,
  onSelectExpense,
  onViewAllExpenses,
  onOpenBudgetModal,
}) => {
  const {
    state: { expenses, categories },
  } = useAppStore();

  const {
    currentMonth,
    todayTotals,
    monthTotals,
    weeklySeries,
    categoryBreakdown,
    budgetStatuses,
  } = useDashboardMetrics();

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const recentExpenses = expenses.slice(0, 5);
  const maxSeriesValue = Math.max(
    1,
    ...weeklySeries.map((pt) => Math.max(pt.expenseTotal, pt.incomeTotal))
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section
          aria-label="Monthly balance summary"
          className="lg:col-span-5 bg-slate-900 dark:bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 flex flex-col justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-400">
              Net Balance · {formatMonthLabel(currentMonth)}
            </p>
            <p className="mt-2 text-3xl sm:text-4xl font-bold font-display font-mono tabular-nums tracking-tight text-white">
              {formatMinorCurrency(monthTotals.netBalance)}
            </p>
            <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400">Monthly Income</p>
                <p className="mt-0.5 text-base font-semibold font-mono tabular-nums text-emerald-400">
                  {formatMinorCurrency(monthTotals.totalIncome, {
                    type: 'income',
                    showPlusForIncome: true,
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Monthly Expenses</p>
                <p className="mt-0.5 text-base font-semibold font-mono tabular-nums text-rose-400">
                  {formatMinorCurrency(monthTotals.totalExpenses, {
                    type: 'expense',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenAdd('expense')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowUpRight size={16} aria-hidden="true" />
              Add Expense
            </button>
            <button
              type="button"
              onClick={() => onOpenAdd('income')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowDownLeft size={16} aria-hidden="true" />
              Add Income
            </button>
          </div>
        </section>

        <section
          aria-label="Daily and weekly activity"
          className="lg:col-span-7 flex flex-col gap-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <SummaryCard
              label="Today's Expenses"
              value={formatMinorCurrency(todayTotals.totalExpenses)}
              sublabel={`${todayTotals.transactionCount} entries today`}
              tone={todayTotals.totalExpenses > 0 ? 'negative' : 'neutral'}
            />
            <SummaryCard
              label="Today's Income"
              value={formatMinorCurrency(todayTotals.totalIncome)}
              sublabel={`Month entries: ${monthTotals.transactionCount}`}
              tone={todayTotals.totalIncome > 0 ? 'positive' : 'neutral'}
            />
          </div>

          <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold font-display text-slate-900 dark:text-slate-100">
                  7-Day Cashflow
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily expenses vs income
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-xs bg-teal-600"
                    aria-hidden="true"
                  />
                  Income
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-xs bg-slate-800 dark:bg-slate-300"
                    aria-hidden="true"
                  />
                  Expense
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
              {weeklySeries.map((pt) => {
                const incomePct = Math.round(
                  (pt.incomeTotal / maxSeriesValue) * 100
                );
                const expensePct = Math.round(
                  (pt.expenseTotal / maxSeriesValue) * 100
                );
                return (
                  <div
                    key={pt.date}
                    className="h-full flex flex-col items-center justify-end gap-1.5"
                    title={`${pt.date}: Income ${formatMinorCurrency(pt.incomeTotal)} · Expense ${formatMinorCurrency(pt.expenseTotal)}`}
                  >
                    <div className="w-full flex-1 flex items-end justify-center gap-1">
                      <div
                        className="w-2.5 rounded-t-sm bg-teal-600 transition-all"
                        style={{
                          height: `${pt.incomeTotal > 0 ? Math.max(8, incomePct) : 2}%`,
                          opacity: pt.incomeTotal > 0 ? 1 : 0.2,
                        }}
                      />
                      <div
                        className="w-2.5 rounded-t-sm bg-slate-800 dark:bg-slate-300 transition-all"
                        style={{
                          height: `${pt.expenseTotal > 0 ? Math.max(8, expensePct) : 2}%`,
                          opacity: pt.expenseTotal > 0 ? 1 : 0.2,
                        }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {pt.shortLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          aria-label="Recent transactions"
          className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
        >
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={onViewAllExpenses}
              className="min-h-[36px] px-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
            >
              View all ({expenses.length})
            </button>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="p-4">
              <EmptyState
                title="No transactions yet"
                description="Record your first expense or income entry to start tracking your ledger."
                actionLabel="Add First Entry"
                onAction={() => onOpenAdd('expense')}
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentExpenses.map((exp) => (
                <TransactionRow
                  key={exp.id}
                  expense={exp}
                  category={categoryMap.get(exp.categoryId)}
                  onSelect={onSelectExpense}
                />
              ))}
            </div>
          )}
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section
            aria-label="Monthly budgets"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
                  Category Budgets
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatMonthLabel(currentMonth)}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenBudgetModal}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                Set Budget
              </button>
            </div>

            {budgetStatuses.length === 0 ? (
              <div className="py-4 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No monthly category limits configured yet.
                </p>
                <button
                  type="button"
                  onClick={onOpenBudgetModal}
                  className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus size={14} aria-hidden="true" />
                  Add Monthly Budget
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {budgetStatuses.map((b) => {
                  const clampedPct = Math.min(100, Math.max(0, b.percentUsed));
                  const barColor =
                    b.status === 'over'
                      ? 'bg-rose-600'
                      : b.status === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-teal-600';

                  return (
                    <div key={b.budgetId} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CategoryIcon
                            icon={b.categoryIcon}
                            color={b.categoryColor}
                            size="sm"
                          />
                          <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {b.categoryName}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                            {formatMinorCurrency(b.spentAmount)} /{' '}
                            {formatMinorCurrency(b.limitAmount)}
                          </p>
                          <p
                            className={`text-[11px] font-medium font-mono tabular-nums ${
                              b.status === 'over'
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {b.status === 'over'
                              ? `Over budget by ${formatMinorCurrency(Math.abs(b.remainingAmount))}`
                              : `Remaining: ${formatMinorCurrency(b.remainingAmount)}`}
                          </p>
                        </div>
                      </div>
                      <div
                        className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                        role="progressbar"
                        aria-valuenow={Math.round(b.percentUsed)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${b.categoryName} budget usage ${b.percentUsed}%`}
                      >
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${clampedPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {categoryBreakdown.length > 0 && (
            <section
              aria-label="Top spending categories this month"
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5"
            >
              <h2 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100 mb-3">
                Top Spending This Month
              </h2>
              <div className="space-y-2.5">
                {categoryBreakdown.slice(0, 4).map((item) => (
                  <div
                    key={item.categoryId}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="text-slate-700 dark:text-slate-300 truncate">
                        {item.categoryName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-xs">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatMinorCurrency(item.totalAmount)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 w-11 text-right">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
