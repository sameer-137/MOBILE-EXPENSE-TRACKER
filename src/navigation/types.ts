import type { TransactionType } from '../types';

export type TabRoute = 'dashboard' | 'expenses' | 'reports' | 'settings';

export type StackScreen =
  | { name: 'add-expense'; defaultType?: TransactionType }
  | { name: 'edit-expense'; expenseId: string }
  | { name: 'expense-detail'; expenseId: string };
