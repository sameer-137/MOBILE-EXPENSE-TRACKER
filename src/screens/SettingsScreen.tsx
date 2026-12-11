import React, { useEffect, useState } from 'react';
import {
  Download,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { CategoryModal } from '../components/CategoryModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { getSchemaHistory } from '../db/database';
import { UNCATEGORIZED_CATEGORY_ID } from '../db/schema';
import { useAppStore } from '../store/AppContext';
import type { Category, CategoryIconName } from '../types';
import { formatMinorToInputString } from '../utils/money';

/**
 * Settings screen managing appearance, custom categories (with safe Uncategorized
 * reassignment on deletion), local SQLite schema migrations, and CSV export.
 */
export const SettingsScreen: React.FC = () => {
  const {
    state: { categories, expenses, theme },
    createCategory,
    updateCategory,
    deleteCategory,
    clearAllData,
    resetSampleData,
    setTheme,
  } = useAppStore();

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [schemaHistory, setSchemaHistory] = useState<
    Array<{ version: number; name: string; appliedAt: string }>
  >([]);

  useEffect(() => {
    void getSchemaHistory().then(setSchemaHistory).catch(() => {});
  }, []);

  const usageCountMap = new Map<string, number>();
  for (const exp of expenses) {
    usageCountMap.set(
      exp.categoryId,
      (usageCountMap.get(exp.categoryId) ?? 0) + 1
    );
  }

  const handleSaveCategory = async (data: {
    id?: string;
    name: string;
    color: string;
    icon: CategoryIconName;
  }) => {
    if (data.id) {
      await updateCategory({
        id: data.id,
        name: data.name,
        color: data.color,
        icon: data.icon,
      });
      setFeedback(`Updated category "${data.name}".`);
    } else {
      await createCategory({
        name: data.name,
        color: data.color,
        icon: data.icon,
      });
      setFeedback(`Created category "${data.name}".`);
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!deletingCategory) return;
    setIsBusy(true);
    try {
      const result = await deleteCategory(deletingCategory.id);
      if (result.reassignedCount > 0) {
        setFeedback(
          `Deleted "${deletingCategory.name}" and reassigned ${result.reassignedCount} ${
            result.reassignedCount === 1 ? 'entry' : 'entries'
          } to Uncategorized.`
        );
      } else {
        setFeedback(`Deleted "${deletingCategory.name}".`);
      }
      setDeletingCategory(null);
    } finally {
      setIsBusy(false);
    }
  };

  const handleExportCsv = () => {
    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
    const header = [
      'Date',
      'Type',
      'Title',
      'Category',
      'Amount',
      'Payment Method',
      'Note',
    ];
    const rows = expenses.map((e) => [
      e.date,
      e.type,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${(categoryMap.get(e.categoryId) ?? 'Uncategorized').replace(/"/g, '""')}"`,
      formatMinorToInputString(e.amount),
      `"${e.paymentMethod}"`,
      `"${(e.note ?? '').replace(/"/g, '""')}"`,
    ]);

    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expense-tracker-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setFeedback(`Exported ${expenses.length} transactions to CSV.`);
  };

  const deletingCount = deletingCategory
    ? usageCountMap.get(deletingCategory.id) ?? 0
    : 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {feedback && (
        <div
          role="status"
          className="bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 rounded-2xl px-4 py-3 text-xs font-medium text-teal-900 dark:text-teal-200 flex items-center justify-between gap-3"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-teal-700 dark:text-teal-300 font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <section
        aria-label="Appearance settings"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
            Appearance
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Switch between light and dark surface contrast
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              theme === 'light'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sun size={14} aria-hidden="true" />
            Light
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              theme === 'dark'
                ? 'bg-slate-900 text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Moon size={14} aria-hidden="true" />
            Dark
          </button>
        </div>
      </section>

      <section
        aria-label="Category management"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
              Categories
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Deleting a category reassigns its entries to Uncategorized
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingCategory(null);
              setCategoryModalOpen(true);
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <Plus size={15} aria-hidden="true" />
            New Category
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {categories.map((cat) => {
            const count = usageCountMap.get(cat.id) ?? 0;
            const isProtected = cat.id === UNCATEGORIZED_CATEGORY_ID;

            return (
              <div
                key={cat.id}
                className="px-5 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryIcon icon={cat.icon} color={cat.color} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {cat.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {count} {count === 1 ? 'entry' : 'entries'}
                      {isProtected ? ' · System fallback' : cat.isDefault ? ' · Default' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!isProtected && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategory(cat);
                          setCategoryModalOpen(true);
                        }}
                        aria-label={`Edit ${cat.name}`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCategory(cat)}
                        aria-label={`Delete ${cat.name}`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Local SQLite data management"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
      >
        <div>
          <h2 className="text-base font-semibold font-display text-slate-900 dark:text-slate-100">
            Local SQLite Ledger
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            All transactions, categories, and budgets persist locally in an indexed SQLite database with foreign-key enforcement.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={expenses.length === 0}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Download size={15} aria-hidden="true" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Restore Sample Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-2"
          >
            <Trash2 size={15} aria-hidden="true" />
            Clear All Entries
          </button>
        </div>

        {schemaHistory.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Applied Schema Migrations
            </p>
            <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {schemaHistory.map((m) => (
                <li key={m.version}>
                  v{m.version} · {m.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <CategoryModal
        isOpen={categoryModalOpen}
        editingCategory={editingCategory}
        existingCategories={categories}
        onSave={handleSaveCategory}
        onClose={() => setCategoryModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        title={`Delete "${deletingCategory?.name ?? ''}"?`}
        description={
          deletingCount > 0
            ? `This category currently has ${deletingCount} ${
                deletingCount === 1 ? 'transaction' : 'transactions'
              }. Deleting it will safely reassign those entries to Uncategorized and remove any monthly budget for this category.`
            : 'This category has no transactions and will be permanently removed.'
        }
        confirmLabel="Delete Category"
        destructive
        isBusy={isBusy}
        onConfirm={handleConfirmDeleteCategory}
        onCancel={() => setDeletingCategory(null)}
      />

      <ConfirmDialog
        isOpen={confirmResetOpen}
        title="Restore sample ledger data?"
        description="This replaces your current transactions, categories, and budgets with the default starter dataset."
        confirmLabel="Restore Sample Data"
        isBusy={isBusy}
        onConfirm={async () => {
          setIsBusy(true);
          try {
            await resetSampleData();
            setFeedback('Restored sample ledger dataset.');
            setConfirmResetOpen(false);
          } finally {
            setIsBusy(false);
          }
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title="Clear all ledger entries?"
        description="This deletes all recorded expenses, income entries, and monthly budgets while keeping your categories intact."
        confirmLabel="Clear All Entries"
        destructive
        isBusy={isBusy}
        onConfirm={async () => {
          setIsBusy(true);
          try {
            await clearAllData();
            setFeedback('Cleared all expenses, income entries, and budgets.');
            setConfirmClearOpen(false);
          } finally {
            setIsBusy(false);
          }
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
