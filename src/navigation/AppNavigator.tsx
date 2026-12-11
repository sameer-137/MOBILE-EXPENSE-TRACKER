import React, { useState } from 'react';
import {
  BottomTabBar,
  DesktopTopBar,
  MobileTopBar,
} from '../components/BottomTabBar';
import { BudgetModal } from '../components/BudgetModal';
import { ErrorBanner } from '../components/ErrorBanner';
import { DashboardScreen } from '../screens/DashboardScreen';
import { ExpenseDetailScreen } from '../screens/ExpenseDetailScreen';
import { ExpenseFormScreen } from '../screens/ExpenseFormScreen';
import { ExpensesScreen } from '../screens/ExpensesScreen';
import { ReportsScreen } from '../screens/ReportsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useAppStore } from '../store/AppContext';
import type { TransactionType } from '../types';
import { getMonthKey } from '../utils/date';
import type { StackScreen, TabRoute } from './types';

const TAB_TITLES: Record<TabRoute, string> = {
  dashboard: 'EXPENSE TRACKER MOBILE',
  expenses: 'Expenses & Income',
  reports: 'Monthly Reports',
  settings: 'Settings',
};

/**
 * Coordinates the 4 primary bottom tabs (Dashboard, Expenses, Reports, Settings)
 * and modal/stack screens (Add/Edit Expense, Expense Details).
 */
export const AppNavigator: React.FC = () => {
  const {
    state: { status, error, categories, budgets, reportMonth },
    reloadFromDatabase,
    upsertBudget,
    deleteBudget,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabRoute>('dashboard');
  const [stack, setStack] = useState<StackScreen[]>([]);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetInitialCategory, setBudgetInitialCategory] = useState<
    string | undefined
  >(undefined);

  const pushScreen = (screen: StackScreen) => {
    setStack((prev) => [...prev, screen]);
  };

  const popScreen = () => {
    setStack((prev) => prev.slice(0, -1));
  };

  const openBudgetModal = (categoryId?: string) => {
    setBudgetInitialCategory(categoryId);
    setBudgetModalOpen(true);
  };

  const topStack = stack.length > 0 ? stack[stack.length - 1] : null;

  if (topStack) {
    if (topStack.name === 'add-expense') {
      return (
        <ExpenseFormScreen
          mode="create"
          defaultType={topStack.defaultType}
          onBack={popScreen}
          onSaved={popScreen}
        />
      );
    }

    if (topStack.name === 'edit-expense') {
      return (
        <ExpenseFormScreen
          mode="edit"
          expenseId={topStack.expenseId}
          onBack={popScreen}
          onSaved={popScreen}
        />
      );
    }

    if (topStack.name === 'expense-detail') {
      return (
        <ExpenseDetailScreen
          expenseId={topStack.expenseId}
          onBack={popScreen}
          onEdit={(id) => pushScreen({ name: 'edit-expense', expenseId: id })}
          onDeleted={popScreen}
        />
      );
    }
  }

  const budgetMonth =
    activeTab === 'reports' ? reportMonth : getMonthKey();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 lg:pb-12">
      <DesktopTopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onAddTransaction={() => pushScreen({ name: 'add-expense' })}
      />
      <MobileTopBar
        title={TAB_TITLES[activeTab]}
        onAddTransaction={() => pushScreen({ name: 'add-expense' })}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {status === 'loading' && (
          <div
            role="status"
            aria-live="polite"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center"
          >
            <div className="w-7 h-7 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
              Opening local SQLite ledger...
            </p>
          </div>
        )}

        {status === 'error' && error && (
          <ErrorBanner message={error} onRetry={reloadFromDatabase} />
        )}

        {status === 'ready' && (
          <>
            {activeTab === 'dashboard' && (
              <DashboardScreen
                onOpenAdd={(defaultType?: TransactionType) =>
                  pushScreen({ name: 'add-expense', defaultType })
                }
                onSelectExpense={(expenseId) =>
                  pushScreen({ name: 'expense-detail', expenseId })
                }
                onViewAllExpenses={() => setActiveTab('expenses')}
                onOpenBudgetModal={() => openBudgetModal()}
              />
            )}

            {activeTab === 'expenses' && (
              <ExpensesScreen
                onOpenAdd={() => pushScreen({ name: 'add-expense' })}
                onSelectExpense={(expenseId) =>
                  pushScreen({ name: 'expense-detail', expenseId })
                }
              />
            )}

            {activeTab === 'reports' && (
              <ReportsScreen onOpenBudgetModal={openBudgetModal} />
            )}

            {activeTab === 'settings' && <SettingsScreen />}
          </>
        )}
      </main>

      <BottomTabBar activeTab={activeTab} onSelectTab={setActiveTab} />

      <BudgetModal
        isOpen={budgetModalOpen}
        month={budgetMonth}
        categories={categories}
        existingBudgets={budgets}
        initialCategoryId={budgetInitialCategory}
        onSave={async (categoryId, month, limitAmount) => {
          await upsertBudget({ categoryId, month, limitAmount });
        }}
        onDelete={deleteBudget}
        onClose={() => setBudgetModalOpen(false)}
      />
    </div>
  );
};
