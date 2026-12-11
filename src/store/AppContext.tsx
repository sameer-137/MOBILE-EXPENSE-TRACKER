import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';
import { clearLedgerData, resetToSampleData } from '../db/database';
import { BudgetRepository } from '../repositories/BudgetRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { ExpenseRepository } from '../repositories/ExpenseRepository';
import type {
  CreateCategoryInput,
  CreateExpenseInput,
  ExpenseFilterState,
  SortDirection,
  SortField,
  UpdateCategoryInput,
  UpdateExpenseInput,
  UpsertBudgetInput,
} from '../types';
import {
  appReducer,
  INITIAL_APP_STATE,
  type AppState,
  type ThemeMode,
} from './reducer';

const THEME_STORAGE_KEY = 'expense_tracker_mobile_theme_v1';

interface AppContextValue {
  state: AppState;
  reloadFromDatabase: () => Promise<void>;
  createExpense: (input: CreateExpenseInput) => Promise<void>;
  updateExpense: (input: UpdateExpenseInput) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  createCategory: (input: CreateCategoryInput) => Promise<void>;
  updateCategory: (input: UpdateCategoryInput) => Promise<void>;
  deleteCategory: (id: string) => Promise<{ reassignedCount: number }>;
  upsertBudget: (input: UpsertBudgetInput) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  clearAllData: () => Promise<void>;
  resetSampleData: () => Promise<void>;
  setFilters: (patch: Partial<ExpenseFilterState>) => void;
  resetFilters: () => void;
  setSort: (sortField: SortField, sortDirection: SortDirection) => void;
  setReportMonth: (month: string) => void;
  setTheme: (theme: ThemeMode) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

async function fetchSnapshot() {
  const [expenses, categories, budgets] = await Promise.all([
    ExpenseRepository.getAll(),
    CategoryRepository.getAll(),
    BudgetRepository.getAll(),
  ]);
  return { expenses, categories, budgets };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(
    appReducer,
    INITIAL_APP_STATE,
    (base: AppState): AppState => {
      if (typeof window !== 'undefined') {
        const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === 'dark' || savedTheme === 'light') {
          return { ...base, theme: savedTheme };
        }
      }
      return base;
    }
  );

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(THEME_STORAGE_KEY, state.theme);
  }, [state.theme]);

  const reloadFromDatabase = useCallback(async () => {
    dispatch({ type: 'LOAD_START' });
    try {
      const snapshot = await fetchSnapshot();
      dispatch({ type: 'LOAD_SUCCESS', payload: snapshot });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load local SQLite database.';
      dispatch({ type: 'LOAD_ERROR', payload: message });
    }
  }, []);

  useEffect(() => {
    void reloadFromDatabase();
  }, [reloadFromDatabase]);

  const syncAfterWrite = useCallback(async () => {
    const snapshot = await fetchSnapshot();
    dispatch({ type: 'SYNC_LEDGER', payload: snapshot });
  }, []);

  const createExpense = useCallback(
    async (input: CreateExpenseInput) => {
      await ExpenseRepository.create(input);
      await syncAfterWrite();
    },
    [syncAfterWrite]
  );

  const updateExpense = useCallback(
    async (input: UpdateExpenseInput) => {
      await ExpenseRepository.update(input);
      await syncAfterWrite();
    },
    [syncAfterWrite]
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      await ExpenseRepository.delete(id);
      await syncAfterWrite();
    },
    [syncAfterWrite]
  );

  const createCategory = useCallback(
    async (input: CreateCategoryInput) => {
      await CategoryRepository.create(input);
      await syncAfterWrite();
    },
    [syncAfterWrite]
  );

  const updateCategory = useCallback(
    async (input: UpdateCategoryInput) => {
      await CategoryRepository.update(input);
      await syncAfterWrite();
    },
    [syncAfterWrite]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const result = await CategoryRepository.deleteCategory(id);
      await syncAfterWrite();
      return result;
    },
    [syncAfterWrite]
  );

  const upsertBudget = useCallback(
    async (input: UpsertBudgetInput) => {
      await BudgetRepository.upsert(input);
      await syncAfterWrite();
    },
    [syncAfterWrite]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      await BudgetRepository.delete(id);
      await syncAfterWrite();
    },
    [syncAfterWrite]
  );

  const clearAllData = useCallback(async () => {
    await clearLedgerData();
    await syncAfterWrite();
  }, [syncAfterWrite]);

  const resetSampleData = useCallback(async () => {
    await resetToSampleData();
    await syncAfterWrite();
  }, [syncAfterWrite]);

  const setFilters = useCallback((patch: Partial<ExpenseFilterState>) => {
    dispatch({ type: 'SET_FILTERS', payload: patch });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  const setSort = useCallback(
    (sortField: SortField, sortDirection: SortDirection) => {
      dispatch({ type: 'SET_SORT', payload: { sortField, sortDirection } });
    },
    []
  );

  const setReportMonth = useCallback((month: string) => {
    dispatch({ type: 'SET_REPORT_MONTH', payload: month });
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    dispatch({ type: 'SET_THEME', payload: theme });
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        reloadFromDatabase,
        createExpense,
        updateExpense,
        deleteExpense,
        createCategory,
        updateCategory,
        deleteCategory,
        upsertBudget,
        deleteBudget,
        clearAllData,
        resetSampleData,
        setFilters,
        resetFilters,
        setSort,
        setReportMonth,
        setTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside an AppProvider.');
  }
  return ctx;
}
