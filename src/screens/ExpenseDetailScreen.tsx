import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { StackHeader } from '../components/StackHeader';
import { useAppStore } from '../store/AppContext';
import { formatDisplayDate } from '../utils/date';
import { formatMinorCurrency } from '../utils/money';

interface ExpenseDetailScreenProps {
  expenseId: string;
  onBack: () => void;
  onEdit: (expenseId: string) => void;
  onDeleted: () => void;
}

/**
 * Stack screen displaying full details of a single expense or income record
 * with Edit and confirmed Delete actions.
 */
export const ExpenseDetailScreen: React.FC<ExpenseDetailScreenProps> = ({
  expenseId,
  onBack,
  onEdit,
  onDeleted,
}) => {
  const {
    state: { expenses, categories },
    deleteExpense,
  } = useAppStore();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const expense = expenses.find((e) => e.id === expenseId);
  const category = expense
    ? categories.find((c) => c.id === expense.categoryId)
    : undefined;

  if (!expense) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <StackHeader title="Entry Details" onBack={onBack} />
        <main className="max-w-2xl mx-auto px-4 pt-8">
          <EmptyState
            title="Transaction not found"
            description="This entry may have been deleted."
            actionLabel="Go Back"
            onAction={onBack}
          />
        </main>
      </div>
    );
  }

  const isIncome = expense.type === 'income';
  const formattedAmount = formatMinorCurrency(expense.amount, {
    type: expense.type,
    showPlusForIncome: true,
  });

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteExpense(expense.id);
      setConfirmOpen(false);
      onDeleted();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
      <StackHeader
        title="Entry Details"
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={() => onEdit(expense.id)}
            aria-label="Edit entry"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40"
          >
            <Pencil size={18} aria-hidden="true" />
          </button>
        }
      />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center">
          <div className="flex justify-center mb-3">
            <CategoryIcon
              icon={category?.icon ?? 'tag'}
              color={category?.color ?? '#64748B'}
              size="lg"
            />
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isIncome ? 'Income' : 'Expense'} · {category?.name ?? 'Uncategorized'}
          </p>
          <h2 className="mt-1 text-xl font-bold font-display text-slate-900 dark:text-slate-100">
            {expense.title}
          </h2>
          <p
            className={`mt-3 text-3xl sm:text-4xl font-bold font-mono tabular-nums ${
              isIncome
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {formattedAmount}
          </p>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          <div className="px-5 py-3.5 flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Date
            </span>
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {formatDisplayDate(expense.date)} ({expense.date})
            </span>
          </div>

          <div className="px-5 py-3.5 flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Payment Method
            </span>
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {expense.paymentMethod}
            </span>
          </div>

          <div className="px-5 py-3.5 flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Category
            </span>
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {category?.name ?? 'Uncategorized'}
            </span>
          </div>

          <div className="px-5 py-3.5">
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Note
            </span>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {expense.note ? expense.note : 'No note attached.'}
            </p>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onEdit(expense.id)}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-2"
          >
            <Pencil size={16} aria-hidden="true" />
            Edit Entry
          </button>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-sm font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 inline-flex items-center justify-center gap-2"
          >
            <Trash2 size={16} aria-hidden="true" />
            Delete
          </button>
        </div>
      </main>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete transaction?"
        description={`"${expense.title}" (${formattedAmount}) will be permanently removed from your local SQLite ledger.`}
        confirmLabel="Delete Entry"
        destructive
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
