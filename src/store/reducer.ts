import type {
  Budget,
  Category,
  Expense,
  ExpenseFilterState,
  SortDirection,
  SortField,
} from '../types';
import { getMonthKey } from '../utils/date';

export type LoadStatus = 'loading' | 'ready' | 'error';
export type ThemeMode = 'light' | 'dark';

export interface AppState {
  expenses: Expense[];
  categories: Category[];
  budgets: Budget[];
  filters: ExpenseFilterState;
  reportMonth: string;
  status: LoadStatus;
  error: string | null;
  theme: ThemeMode;
}

export const DEFAULT_FILTERS: ExpenseFilterState = {
  datePreset: 'month',
  customStartDate: '',
  customEndDate: '',
  categoryId: 'all',
  paymentMethod: 'all',
  type: 'all',
  minAmountMinor: null,
  maxAmountMinor: null,
  searchQuery: '',
  sortField: 'date',
  sortDirection: 'desc',
};

export const INITIAL_APP_STATE: AppState = {
  expenses: [],
  categories: [],
  budgets: [],
  filters: DEFAULT_FILTERS,
  reportMonth: getMonthKey(),
  status: 'loading',
  error: null,
  theme: 'light',
};

export type AppAction =
  | { type: 'LOAD_START' }
  | {
      type: 'LOAD_SUCCESS';
      payload: {
        expenses: Expense[];
        categories: Category[];
        budgets: Budget[];
      };
    }
  | { type: 'LOAD_ERROR'; payload: string }
  | {
      type: 'SYNC_LEDGER';
      payload: {
        expenses: Expense[];
        categories: Category[];
        budgets: Budget[];
      };
    }
  | { type: 'SET_FILTERS'; payload: Partial<ExpenseFilterState> }
  | { type: 'RESET_FILTERS' }
  | {
      type: 'SET_SORT';
      payload: { sortField: SortField; sortDirection: SortDirection };
    }
  | { type: 'SET_REPORT_MONTH'; payload: string }
  | { type: 'SET_THEME'; payload: ThemeMode };

/**
 * Pure state reducer. Side effects and SQLite reads/writes live strictly
 * in the repository layer and Store service actions.
 */
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_START':
      return {
        ...state,
        status: 'loading',
        error: null,
      };
    case 'LOAD_SUCCESS':
      return {
        ...state,
        expenses: action.payload.expenses,
        categories: action.payload.categories,
        budgets: action.payload.budgets,
        status: 'ready',
        error: null,
      };
    case 'LOAD_ERROR':
      return {
        ...state,
        status: 'error',
        error: action.payload,
      };
    case 'SYNC_LEDGER':
      return {
        ...state,
        expenses: action.payload.expenses,
        categories: action.payload.categories,
        budgets: action.payload.budgets,
        status: 'ready',
        error: null,
      };
    case 'SET_FILTERS':
      return {
        ...state,
        filters: {
          ...state.filters,
          ...action.payload,
        },
      };
    case 'RESET_FILTERS':
      return {
        ...state,
        filters: DEFAULT_FILTERS,
      };
    case 'SET_SORT':
      return {
        ...state,
        filters: {
          ...state.filters,
          sortField: action.payload.sortField,
          sortDirection: action.payload.sortDirection,
        },
      };
    case 'SET_REPORT_MONTH':
      return {
        ...state,
        reportMonth: action.payload,
      };
    case 'SET_THEME':
      return {
        ...state,
        theme: action.payload,
      };
    default:
      return state;
  }
}
