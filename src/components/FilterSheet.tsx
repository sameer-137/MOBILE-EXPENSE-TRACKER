import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  PAYMENT_METHODS,
  type Category,
  type DatePreset,
  type ExpenseFilterState,
  type PaymentMethod,
  type SortDirection,
  type SortField,
  type TransactionType,
} from '../types';
import {
  formatMinorToInputString,
  parseNonNegativeAmountToMinor,
} from '../utils/money';

interface FilterSheetProps {
  isOpen: boolean;
  filters: ExpenseFilterState;
  categories: readonly Category[];
  onApply: (patch: Partial<ExpenseFilterState>) => void;
  onReset: () => void;
  onClose: () => void;
}

const DATE_PRESET_OPTIONS: readonly { value: DatePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: '7 Days' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom' },
  { value: 'all', label: 'All Time' },
];

/**
 * Bottom sheet (mobile) / centered modal (desktop) for filtering transactions
 * by date range, type, category, payment method, amount range, and sort order.
 */
export const FilterSheet: React.FC<FilterSheetProps> = ({
  isOpen,
  filters,
  categories,
  onApply,
  onReset,
  onClose,
}) => {
  const [datePreset, setDatePreset] = useState<DatePreset>(filters.datePreset);
  const [customStartDate, setCustomStartDate] = useState(
    filters.customStartDate
  );
  const [customEndDate, setCustomEndDate] = useState(filters.customEndDate);
  const [type, setType] = useState<TransactionType | 'all'>(filters.type);
  const [categoryId, setCategoryId] = useState<string | 'all'>(
    filters.categoryId
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | 'all'>(
    filters.paymentMethod
  );
  const [minAmountStr, setMinAmountStr] = useState('');
  const [maxAmountStr, setMaxAmountStr] = useState('');
  const [sortField, setSortField] = useState<SortField>(filters.sortField);
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    filters.sortDirection
  );
  const [rangeError, setRangeError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDatePreset(filters.datePreset);
    setCustomStartDate(filters.customStartDate);
    setCustomEndDate(filters.customEndDate);
    setType(filters.type);
    setCategoryId(filters.categoryId);
    setPaymentMethod(filters.paymentMethod);
    setMinAmountStr(
      filters.minAmountMinor !== null
        ? formatMinorToInputString(filters.minAmountMinor)
        : ''
    );
    setMaxAmountStr(
      filters.maxAmountMinor !== null
        ? formatMinorToInputString(filters.maxAmountMinor)
        : ''
    );
    setSortField(filters.sortField);
    setSortDirection(filters.sortDirection);
    setRangeError(null);
  }, [isOpen, filters]);

  if (!isOpen) return null;

  const handleApply = () => {
    let minMinor: number | null = null;
    let maxMinor: number | null = null;

    if (minAmountStr.trim() !== '') {
      minMinor = parseNonNegativeAmountToMinor(minAmountStr);
      if (minMinor === null) {
        setRangeError('Minimum amount must be a valid number with up to 2 decimals.');
        return;
      }
    }

    if (maxAmountStr.trim() !== '') {
      maxMinor = parseNonNegativeAmountToMinor(maxAmountStr);
      if (maxMinor === null) {
        setRangeError('Maximum amount must be a valid number with up to 2 decimals.');
        return;
      }
    }

    if (minMinor !== null && maxMinor !== null && minMinor > maxMinor) {
      setRangeError('Minimum amount cannot exceed maximum amount.');
      return;
    }

    if (
      datePreset === 'custom' &&
      customStartDate &&
      customEndDate &&
      customStartDate > customEndDate
    ) {
      setRangeError('Start date cannot be after end date.');
      return;
    }

    onApply({
      datePreset,
      customStartDate,
      customEndDate,
      type,
      categoryId,
      paymentMethod,
      minAmountMinor: minMinor,
      maxAmountMinor: maxMinor,
      sortField,
      sortDirection,
    });
    onClose();
  };

  const handleReset = () => {
    onReset();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden">
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 shrink-0" />

        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2
            id="filter-sheet-title"
            className="text-base font-semibold font-display text-slate-900 dark:text-slate-100"
          >
            Filter &amp; Sort Ledger
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Date Range
            </p>
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {DATE_PRESET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDatePreset(opt.value)}
                  className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    datePreset === opt.value
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {datePreset === 'custom' && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="filter-start-date"
                    className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
                  >
                    From
                  </label>
                  <input
                    id="filter-start-date"
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="filter-end-date"
                    className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
                  >
                    To
                  </label>
                  <input
                    id="filter-end-date"
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Entry Type
            </p>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(['all', 'expense', 'income'] as const).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setType(val)}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold capitalize transition-colors ${
                    type === val
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {val === 'all' ? 'All Entries' : val}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="filter-category"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="filter-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-payment"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Payment Method
              </label>
              <select
                id="filter-payment"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod | 'all')
                }
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="all">All Methods</option>
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Amount Range (₹)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="filter-min-amt" className="sr-only">
                  Minimum amount
                </label>
                <input
                  id="filter-min-amt"
                  type="text"
                  inputMode="decimal"
                  placeholder="Min (e.g. 100.00)"
                  value={minAmountStr}
                  onChange={(e) => setMinAmountStr(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="filter-max-amt" className="sr-only">
                  Maximum amount
                </label>
                <input
                  id="filter-max-amt"
                  type="text"
                  inputMode="decimal"
                  placeholder="Max (e.g. 5000.00)"
                  value={maxAmountStr}
                  onChange={(e) => setMaxAmountStr(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="filter-sort-field"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Sort By
              </label>
              <select
                id="filter-sort-field"
                value={sortField}
                onChange={(e) => setSortField(e.target.value as SortField)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="date">Date</option>
                <option value="amount">Amount</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="filter-sort-dir"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Order
              </label>
              <select
                id="filter-sort-dir"
                value={sortDirection}
                onChange={(e) =>
                  setSortDirection(e.target.value as SortDirection)
                }
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="desc">
                  {sortField === 'date' ? 'Newest First' : 'Highest First'}
                </option>
                <option value="asc">
                  {sortField === 'date' ? 'Oldest First' : 'Lowest First'}
                </option>
              </select>
            </div>
          </div>

          {rangeError && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {rangeError}
            </p>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};
