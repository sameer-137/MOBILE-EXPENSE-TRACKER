import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Budget, Category } from '../types';
import { formatMonthLabel } from '../utils/date';
import { formatMinorToInputString } from '../utils/money';
import { validateBudgetLimit } from '../utils/validators';
import { CategoryIcon } from './CategoryIcon';

interface BudgetModalProps {
  isOpen: boolean;
  month: string;
  categories: readonly Category[];
  existingBudgets: readonly Budget[];
  initialCategoryId?: string;
  onSave: (categoryId: string, month: string, limitAmount: number) => Promise<void>;
  onDelete?: (budgetId: string) => Promise<void>;
  onClose: () => void;
}

/**
 * Accessible modal for creating, updating, or removing a monthly category budget.
 */
export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  month,
  categories,
  existingBudgets,
  initialCategoryId,
  onSave,
  onDelete,
  onClose,
}) => {
  const expenseCategories = categories.filter((c) => c.id !== 'cat_income');

  const [categoryId, setCategoryId] = useState(
    initialCategoryId ?? expenseCategories[0]?.id ?? ''
  );
  const [limitStr, setLimitStr] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const targetCat = initialCategoryId ?? expenseCategories[0]?.id ?? '';
    setCategoryId(targetCat);
    const match = existingBudgets.find(
      (b) => b.categoryId === targetCat && b.month === month
    );
    setLimitStr(match ? formatMinorToInputString(match.limitAmount) : '');
    setError(null);
  }, [isOpen, initialCategoryId, month]);

  useEffect(() => {
    if (!isOpen) return;
    const match = existingBudgets.find(
      (b) => b.categoryId === categoryId && b.month === month
    );
    setLimitStr(match ? formatMinorToInputString(match.limitAmount) : '');
  }, [categoryId, month, existingBudgets, isOpen]);

  if (!isOpen) return null;

  const existingMatch = existingBudgets.find(
    (b) => b.categoryId === categoryId && b.month === month
  );
  const selectedCategory = categories.find((c) => c.id === categoryId);
  const validation = validateBudgetLimit(limitStr);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.isValid || validation.parsedLimitMinor === null) return;
    setIsSaving(true);
    setError(null);
    try {
      await onSave(categoryId, month, validation.parsedLimitMinor);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save budget.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!existingMatch || !onDelete) return;
    setIsSaving(true);
    try {
      await onDelete(existingMatch.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove budget.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 shadow-xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2
              id="budget-modal-title"
              className="text-base font-semibold font-display text-slate-900 dark:text-slate-100"
            >
              Monthly Budget
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatMonthLabel(month)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close budget dialog"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="budget-category"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Category
            </label>
            <div className="flex items-center gap-2.5">
              {selectedCategory && (
                <CategoryIcon
                  icon={selectedCategory.icon}
                  color={selectedCategory.color}
                  size="sm"
                />
              )}
              <select
                id="budget-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex-1 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                {expenseCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="budget-limit"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Monthly Limit (₹)
            </label>
            <input
              id="budget-limit"
              type="text"
              inputMode="decimal"
              value={limitStr}
              onChange={(e) => setLimitStr(e.target.value)}
              placeholder="e.g. 8000.00"
              aria-invalid={limitStr.length > 0 && !validation.isValid}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
            />
            {limitStr.length > 0 && validation.error && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {validation.error}
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center gap-2.5">
          {existingMatch && onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isSaving}
              aria-label="Remove budget"
              className="min-w-[44px] min-h-[44px] px-3 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center"
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!validation.isValid || isSaving}
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
          >
            {isSaving ? 'Saving...' : existingMatch ? 'Update Budget' : 'Set Budget'}
          </button>
        </div>
      </form>
    </div>
  );
};
