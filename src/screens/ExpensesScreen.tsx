import React, { useState } from 'react';
import {
  ArrowDownUp,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { FilterSheet } from '../components/FilterSheet';
import { SummaryCard } from '../components/SummaryCard';
import { TransactionRow } from '../components/TransactionRow';
import { useAppStore } from '../store/AppContext';
import {
  useFilteredExpenses,
  useFilteredTotals,
} from '../store/selectors';
import type { DatePreset } from '../types';
import { formatMinorCurrency } from '../utils/money';

interface ExpensesScreenProps {
  onOpenAdd: () => void;
  onSelectExpense: (expenseId: string) => void;
}

const QUICK_DATE_PRESETS: readonly { value: DatePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'all', label: 'All' },
];

/**
 * Full searchable, filterable, and sortable ledger screen.
 * Displays live totals (expenses, income, net balance) derived from the active filter.
 */
export const ExpensesScreen: React.FC<ExpensesScreenProps> = ({
  onOpenAdd,
  onSelectExpense,
}) => {
  const {
    state: { filters, categories },
    setFilters,
    resetFilters,
    setSort,
  } = useAppStore();

  const filteredExpenses = useFilteredExpenses();
  const filteredTotals = useFilteredTotals();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const activeFilterCount =
    (filters.datePreset !== 'month' ? 1 : 0) +
    (filters.categoryId !== 'all' ? 1 : 0) +
    (filters.paymentMethod !== 'all' ? 1 : 0) +
    (filters.type !== 'all' ? 1 : 0) +
    (filters.minAmountMinor !== null ? 1 : 0) +
    (filters.maxAmountMinor !== null ? 1 : 0);

  const toggleSortDirection = () => {
    setSort(
      filters.sortField,
      filters.sortDirection === 'desc' ? 'asc' : 'desc'
    );
  };

  return (
    <div className="space-y-5">
      <section aria-label="Filtered ledger totals" className="grid grid-cols-3 gap-3">
        <SummaryCard
          label="Expenses"
          value={formatMinorCurrency(filteredTotals.totalExpenses)}
          tone="negative"
        />
        <SummaryCard
          label="Income"
          value={formatMinorCurrency(filteredTotals.totalIncome)}
          tone="positive"
        />
        <SummaryCard
          label="Net Balance"
          value={formatMinorCurrency(filteredTotals.netBalance)}
          sublabel={`${filteredTotals.transactionCount} entries`}
          tone={
            filteredTotals.netBalance > 0
              ? 'positive'
              : filteredTotals.netBalance < 0
                ? 'negative'
                : 'neutral'
          }
        />
      </section>

      <section
        aria-label="Search and filter controls"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="ledger-search" className="sr-only">
              Search transactions by title or note
            </label>
            <input
              id="ledger-search"
              type="search"
              value={filters.searchQuery}
              onChange={(e) => setFilters({ searchQuery: e.target.value })}
              placeholder="Search title or note..."
              className="w-full min-h-[44px] pl-10 pr-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {filters.searchQuery && (
              <button
                type="button"
                onClick={() => setFilters({ searchQuery: '' })}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFilterOpen(true)}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleSortDirection}
              aria-label={`Sort by ${filters.sortField}, currently ${filters.sortDirection === 'desc' ? 'descending' : 'ascending'}`}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowDownUp size={15} aria-hidden="true" />
              <span>
                {filters.sortField === 'date' ? 'Date' : 'Amount'} ·{' '}
                {filters.sortDirection === 'desc' ? 'Desc' : 'Asc'}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {QUICK_DATE_PRESETS.map((preset) => {
              const active = filters.datePreset === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setFilters({ datePreset: preset.value })}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {activeFilterCount > 0 || filters.searchQuery ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[34px] px-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
            >
              Reset all filters
            </button>
          ) : null}
        </div>
      </section>

      {filteredExpenses.length === 0 ? (
        <EmptyState
          title="No matching transactions"
          description={
            activeFilterCount > 0 || filters.searchQuery
              ? 'Try widening your date range, clearing search keywords, or resetting active filters.'
              : 'Your ledger has no entries for this period yet.'
          }
          actionLabel={
            activeFilterCount > 0 || filters.searchQuery
              ? 'Reset Filters'
              : 'Add Entry'
          }
          onAction={
            activeFilterCount > 0 || filters.searchQuery
              ? resetFilters
              : onOpenAdd
          }
        />
      ) : (
        <section
          aria-label="Transaction list"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800"
        >
          {filteredExpenses.map((item) => (
            <TransactionRow
              key={item.id}
              expense={item}
              category={categoryMap.get(item.categoryId)}
              onSelect={onSelectExpense}
            />
          ))}
        </section>
      )}

      <FilterSheet
        isOpen={isFilterOpen}
        filters={filters}
        categories={categories}
        onApply={setFilters}
        onReset={resetFilters}
        onClose={() => setIsFilterOpen(false)}
      />
    </div>
  );
};
