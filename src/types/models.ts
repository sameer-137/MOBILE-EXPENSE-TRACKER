/**
 * Core domain models for EXPENSE TRACKER MOBILE.
 * All monetary amounts are stored as integer minor units (e.g., cents)
 * to eliminate IEEE-754 floating-point rounding inaccuracies.
 */

export type TransactionType = 'expense' | 'income';

export type PaymentMethod =
  | 'Cash'
  | 'Card'
  | 'Bank Transfer'
  | 'Digital Wallet'
  | 'Other';

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  'Card',
  'Cash',
  'Bank Transfer',
  'Digital Wallet',
  'Other',
] as const;

export type CategoryIconName =
  | 'utensils'
  | 'car'
  | 'receipt'
  | 'shopping-bag'
  | 'heart-pulse'
  | 'wallet'
  | 'home'
  | 'coffee'
  | 'plane'
  | 'gift'
  | 'briefcase'
  | 'tag';

export interface Expense {
  id: string;
  title: string;
  /** Integer minor units (cents), strictly > 0 */
  amount: number;
  type: TransactionType;
  categoryId: string;
  /** ISO calendar date string (YYYY-MM-DD) */
  date: string;
  note: string | null;
  paymentMethod: PaymentMethod;
  /** ISO-8601 timestamp */
  createdAt: string;
  /** ISO-8601 timestamp */
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  /** Hex color code (e.g., #0F766E) */
  color: string;
  icon: CategoryIconName;
  isDefault: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  /** Calendar month key in YYYY-MM format */
  month: string;
  /** Integer minor units (cents), strictly > 0 */
  limitAmount: number;
}

export interface CreateExpenseInput {
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  note: string | null;
  paymentMethod: PaymentMethod;
}

export interface UpdateExpenseInput extends CreateExpenseInput {
  id: string;
}

export interface CreateCategoryInput {
  name: string;
  color: string;
  icon: CategoryIconName;
}

export interface UpdateCategoryInput {
  id: string;
  name: string;
  color: string;
  icon: CategoryIconName;
}

export interface UpsertBudgetInput {
  categoryId: string;
  month: string;
  limitAmount: number;
}
