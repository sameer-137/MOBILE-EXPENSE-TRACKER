import React, { useMemo, useState } from 'react';
import { CategoryIcon } from '../components/CategoryIcon';
import { StackHeader } from '../components/StackHeader';
import { useAppStore } from '../store/AppContext';
import {
  PAYMENT_METHODS,
  type PaymentMethod,
  type TransactionType,
} from '../types';
import { getTodayIsoDate } from '../utils/date';
import { formatMinorToInputString } from '../utils/money';
import { validateExpenseForm } from '../utils/validators';

interface ExpenseFormScreenProps {
  mode: 'create' | 'edit';
  expenseId?: string;
  defaultType?: TransactionType;
  onBack: () => void;
  onSaved: () => void;
}

/**
 * Stack screen for creating or editing an expense or income entry.
 * Shows inline validation errors and keeps Submit disabled until all constraints pass.
 */
export const ExpenseFormScreen: React.FC<ExpenseFormScreenProps> = ({
  mode,
  expenseId,
  defaultType = 'expense',
  onBack,
  onSaved,
}) => {
  const {
    state: { expenses, categories },
    createExpense,
    updateExpense,
  } = useAppStore();

  const existing =
    mode === 'edit' && expenseId
      ? expenses.find((e) => e.id === expenseId)
      : undefined;

  const fallbackCategoryId =
    existing?.categoryId ??
    (defaultType === 'income'
      ? categories.find((c) => c.id === 'cat_income')?.id ?? categories[0]?.id ?? ''
      : categories.find((c) => c.id === 'cat_food')?.id ?? categories[0]?.id ?? '');

  const [type, setType] = useState<TransactionType>(existing?.type ?? defaultType);
  const [amount, setAmount] = useState(
    existing ? formatMinorToInputString(existing.amount) : ''
  );
  const [title, setTitle] = useState(existing?.title ?? '');
  const [categoryId, setCategoryId] = useState(fallbackCategoryId);
  const [date, setDate] = useState(existing?.date ?? getTodayIsoDate());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    existing?.paymentMethod ?? 'Card'
  );
  const [note, setNote] = useState(existing?.note ?? '');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validCategoryIds = useMemo(
    () => new Set(categories.map((c) => c.id)),
    [categories]
  );

  const validation = useMemo(
    () =>
      validateExpenseForm(
        {
          title,
          amount,
          type,
          categoryId,
          date,
          note,
          paymentMethod,
        },
        validCategoryIds
      ),
    [title, amount, type, categoryId, date, note, paymentMethod, validCategoryIds]
  );

  const markTouched = (field: string) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    if (mode === 'create') {
      if (nextType === 'income' && categories.some((c) => c.id === 'cat_income')) {
        setCategoryId('cat_income');
      } else if (
        nextType === 'expense' &&
        categoryId === 'cat_income' &&
        categories.some((c) => c.id === 'cat_food')
      ) {
        setCategoryId('cat_food');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      title: true,
      amount: true,
      categoryId: true,
      date: true,
      note: true,
    });

    if (!validation.isValid || validation.parsedAmountMinor === null) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        title: title.trim(),
        amount: validation.parsedAmountMinor,
        type,
        categoryId,
        date,
        note: note.trim().length > 0 ? note.trim() : null,
        paymentMethod,
      };

      if (mode === 'edit' && existing) {
        await updateExpense({ ...payload, id: existing.id });
      } else {
        await createExpense(payload);
      }
      onSaved();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save entry to SQLite.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const todayIso = getTodayIsoDate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-28">
      <StackHeader
        title={mode === 'edit' ? 'Edit Entry' : 'New Entry'}
        onBack={onBack}
      />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-5">
            <div>
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                Entry Type
              </span>
              <div
                role="tablist"
                aria-label="Transaction type"
                className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl"
              >
                {(['expense', 'income'] as const).map((opt) => {
                  const active = type === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleTypeSwitch(opt)}
                      className={`min-h-[44px] rounded-lg text-sm font-semibold capitalize transition-colors ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="entry-amount"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Amount (₹)
              </label>
              <input
                id="entry-amount"
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  markTouched('amount');
                }}
                onBlur={() => markTouched('amount')}
                aria-invalid={Boolean(touched.amount && validation.errors.amount)}
                aria-describedby="entry-amount-error"
                className="w-full min-h-[52px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              {touched.amount && validation.errors.amount && (
                <p
                  id="entry-amount-error"
                  className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {validation.errors.amount}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="entry-title"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Title
                </label>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {title.trim().length}/50
                </span>
              </div>
              <input
                id="entry-title"
                type="text"
                maxLength={50}
                placeholder={
                  type === 'income'
                    ? 'e.g. Monthly Salary Deposit'
                    : 'e.g. Neighborhood Grocery Run'
                }
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  markTouched('title');
                }}
                onBlur={() => markTouched('title')}
                aria-invalid={Boolean(touched.title && validation.errors.title)}
                aria-describedby="entry-title-error"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              {touched.title && validation.errors.title && (
                <p
                  id="entry-title-error"
                  className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {validation.errors.title}
                </p>
              )}
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Category
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {categories.map((cat) => {
                  const selected = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryId(cat.id);
                        markTouched('categoryId');
                      }}
                      aria-pressed={selected}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                        selected
                          ? 'border-teal-700 bg-teal-50/70 dark:bg-teal-950/40 dark:border-teal-500'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <CategoryIcon
                        icon={cat.icon}
                        color={cat.color}
                        size="sm"
                      />
                      <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        {cat.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              {touched.categoryId && validation.errors.categoryId && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {validation.errors.categoryId}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="entry-date"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Date
                </label>
                <input
                  id="entry-date"
                  type="date"
                  max={todayIso}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    markTouched('date');
                  }}
                  onBlur={() => markTouched('date')}
                  aria-invalid={Boolean(touched.date && validation.errors.date)}
                  aria-describedby="entry-date-error"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                {touched.date && validation.errors.date && (
                  <p
                    id="entry-date-error"
                    className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {validation.errors.date}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="entry-payment"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Payment Method
                </label>
                <select
                  id="entry-payment"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="entry-note"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Note (Optional)
                </label>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {note.length}/200
                </span>
              </div>
              <textarea
                id="entry-note"
                rows={3}
                maxLength={220}
                placeholder="Add merchant details, receipt reference, or memo..."
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  markTouched('note');
                }}
                aria-invalid={Boolean(touched.note && validation.errors.note)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              {touched.note && validation.errors.note && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {validation.errors.note}
                </p>
              )}
            </div>
          </div>

          {submitError && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-600 dark:text-rose-400 px-1"
            >
              {submitError}
            </p>
          )}

          <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-50 via-slate-50 to-transparent dark:from-slate-950 dark:via-slate-950">
            <div className="max-w-2xl mx-auto">
              <button
                type="submit"
                disabled={!validation.isValid || isSubmitting}
                className="w-full min-h-[48px] rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                {isSubmitting
                  ? 'Saving...'
                  : mode === 'edit'
                    ? 'Save Changes'
                    : type === 'income'
                      ? 'Save Income'
                      : 'Save Expense'}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};
