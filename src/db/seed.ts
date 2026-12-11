import type { Category, PaymentMethod, TransactionType } from '../types';
import { UNCATEGORIZED_CATEGORY_ID } from './schema';

export const DEFAULT_CATEGORIES: readonly Category[] = [
  {
    id: 'cat_food',
    name: 'Food',
    color: '#D97706',
    icon: 'utensils',
    isDefault: true,
  },
  {
    id: 'cat_transport',
    name: 'Transport',
    color: '#0284C7',
    icon: 'car',
    isDefault: true,
  },
  {
    id: 'cat_bills',
    name: 'Bills',
    color: '#4F46E5',
    icon: 'receipt',
    isDefault: true,
  },
  {
    id: 'cat_shopping',
    name: 'Shopping',
    color: '#DB2777',
    icon: 'shopping-bag',
    isDefault: true,
  },
  {
    id: 'cat_health',
    name: 'Health',
    color: '#059669',
    icon: 'heart-pulse',
    isDefault: true,
  },
  {
    id: 'cat_income',
    name: 'Salary & Income',
    color: '#0F766E',
    icon: 'wallet',
    isDefault: true,
  },
  {
    id: UNCATEGORIZED_CATEGORY_ID,
    name: 'Uncategorized',
    color: '#64748B',
    icon: 'tag',
    isDefault: true,
  },
];

function formatDateOffset(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function currentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export interface SeedExpenseRow {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  note: string | null;
  paymentMethod: PaymentMethod;
}

export function buildSampleExpenses(): SeedExpenseRow[] {
  return [
    {
      id: 'exp_seed_1',
      title: 'Monthly Salary Credit',
      amount: 8500000,
      type: 'income',
      categoryId: 'cat_income',
      date: formatDateOffset(10),
      note: 'Primary salary NEFT deposit',
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'exp_seed_2',
      title: 'Fresh Produce & Groceries',
      amount: 185000,
      type: 'expense',
      categoryId: 'cat_food',
      date: formatDateOffset(0),
      note: 'Weekly vegetables, dairy, and pantry staples',
      paymentMethod: 'Digital Wallet',
    },
    {
      id: 'exp_seed_3',
      title: 'Metro Smart Card Recharge',
      amount: 120000,
      type: 'expense',
      categoryId: 'cat_transport',
      date: formatDateOffset(2),
      note: 'Monthly commuter metro recharge',
      paymentMethod: 'Digital Wallet',
    },
    {
      id: 'exp_seed_4',
      title: 'Electricity & Fiber Broadband',
      amount: 245000,
      type: 'expense',
      categoryId: 'cat_bills',
      date: formatDateOffset(4),
      note: 'Auto-debit monthly utility bill',
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'exp_seed_5',
      title: 'Filter Coffee & Tiffin Lunch',
      amount: 42000,
      type: 'expense',
      categoryId: 'cat_food',
      date: formatDateOffset(1),
      note: 'Quick lunch near office',
      paymentMethod: 'Card',
    },
    {
      id: 'exp_seed_6',
      title: 'Pharmacy Wellness Refill',
      amount: 68000,
      type: 'expense',
      categoryId: 'cat_health',
      date: formatDateOffset(3),
      note: 'Vitamins and prescription medicines',
      paymentMethod: 'Card',
    },
    {
      id: 'exp_seed_7',
      title: 'Running Shoes Replacement',
      amount: 399900,
      type: 'expense',
      categoryId: 'cat_shopping',
      date: formatDateOffset(6),
      note: 'End-of-season athletic store offer',
      paymentMethod: 'Card',
    },
    {
      id: 'exp_seed_8',
      title: 'Freelance UI Consultation',
      amount: 1850000,
      type: 'income',
      categoryId: 'cat_income',
      date: formatDateOffset(5),
      note: 'Design audit invoice #204',
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'exp_seed_9',
      title: 'Weekend Farmers Market',
      amount: 65000,
      type: 'expense',
      categoryId: 'cat_food',
      date: formatDateOffset(5),
      note: 'Fresh bakery bread and fruit',
      paymentMethod: 'Cash',
    },
  ];
}

export function buildSampleBudgets(): Array<{
  id: string;
  categoryId: string;
  month: string;
  limitAmount: number;
}> {
  const month = currentMonthKey();
  return [
    {
      id: `bgt_${month}_food`,
      categoryId: 'cat_food',
      month,
      limitAmount: 800000,
    },
    {
      id: `bgt_${month}_transport`,
      categoryId: 'cat_transport',
      month,
      limitAmount: 300000,
    },
    {
      id: `bgt_${month}_bills`,
      categoryId: 'cat_bills',
      month,
      limitAmount: 500000,
    },
    {
      id: `bgt_${month}_shopping`,
      categoryId: 'cat_shopping',
      month,
      limitAmount: 350000,
    },
    {
      id: `bgt_${month}_health`,
      categoryId: 'cat_health',
      month,
      limitAmount: 250000,
    },
  ];
}
