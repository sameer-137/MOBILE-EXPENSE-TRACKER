import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_FILTERS } from '../store/reducer.ts';
import type { Budget, Category, Expense } from '../types/index.ts';
import {
  calculateBudgetStatuses,
  calculateCategoryBreakdown,
  calculateDailyTotals,
  calculateMonthlyTotals,
  calculateTotals,
  filterAndSortExpenses,
} from '../utils/calculations.ts';

const SAMPLE_CATEGORIES: Category[] = [
  { id: 'cat_food', name: 'Food', color: '#D97706', icon: 'utensils', isDefault: true },
  { id: 'cat_bills', name: 'Bills', color: '#4F46E5', icon: 'receipt', isDefault: true },
  { id: 'cat_income', name: 'Salary', color: '#0F766E', icon: 'wallet', isDefault: true },
];

const SAMPLE_EXPENSES: Expense[] = [
  {
    id: 'e1',
    title: 'Payroll',
    amount: 300000,
    type: 'income',
    categoryId: 'cat_income',
    date: '2026-12-01',
    note: 'December salary',
    paymentMethod: 'Bank Transfer',
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'e2',
    title: 'Groceries',
    amount: 7500,
    type: 'expense',
    categoryId: 'cat_food',
    date: '2026-12-11',
    note: 'Organic market',
    paymentMethod: 'Card',
    createdAt: '2026-12-11T09:00:00Z',
    updatedAt: '2026-12-11T09:00:00Z',
  },
  {
    id: 'e3',
    title: 'Electric Utility',
    amount: 2500,
    type: 'expense',
    categoryId: 'cat_bills',
    date: '2026-12-10',
    note: null,
    paymentMethod: 'Digital Wallet',
    createdAt: '2026-12-10T12:00:00Z',
    updatedAt: '2026-12-10T12:00:00Z',
  },
];

describe('total and breakdown calculations', () => {
  it('computes total expenses, income, and net balance accurately', () => {
    const totals = calculateTotals(SAMPLE_EXPENSES);
    assert.equal(totals.totalIncome, 300000);
    assert.equal(totals.totalExpenses, 10000);
    assert.equal(totals.netBalance, 290000);
    assert.equal(totals.transactionCount, 3);
  });

  it('computes category breakdown percentages', () => {
    const breakdown = calculateCategoryBreakdown(
      SAMPLE_EXPENSES,
      SAMPLE_CATEGORIES,
      'expense'
    );
    assert.equal(breakdown.length, 2);
    assert.equal(breakdown[0].categoryId, 'cat_food');
    assert.equal(breakdown[0].percentage, 75);
    assert.equal(breakdown[1].categoryId, 'cat_bills');
    assert.equal(breakdown[1].percentage, 25);
  });

  it('computes daily and monthly totals', () => {
    const dayTotals = calculateDailyTotals(SAMPLE_EXPENSES, '2026-12-11');
    assert.equal(dayTotals.totalExpenses, 7500);
    assert.equal(dayTotals.totalIncome, 0);

    const monthTotals = calculateMonthlyTotals(SAMPLE_EXPENSES, '2026-12');
    assert.equal(monthTotals.totalIncome, 300000);
    assert.equal(monthTotals.totalExpenses, 10000);
  });

  it('computes monthly budget remaining and over-budget statuses', () => {
    const budgets: Budget[] = [
      { id: 'b1', categoryId: 'cat_food', month: '2026-12', limitAmount: 5000 },
      { id: 'b2', categoryId: 'cat_bills', month: '2026-12', limitAmount: 10000 },
    ];

    const statuses = calculateBudgetStatuses(
      budgets,
      SAMPLE_EXPENSES,
      SAMPLE_CATEGORIES,
      '2026-12'
    );

    const food = statuses.find((s) => s.categoryId === 'cat_food');
    const bills = statuses.find((s) => s.categoryId === 'cat_bills');
    assert.ok(food);
    assert.ok(bills);

    assert.equal(food.status, 'over');
    assert.equal(food.statusLabel, 'Over budget');
    assert.equal(food.remainingAmount, -2500);

    assert.equal(bills.status, 'within');
    assert.equal(bills.statusLabel, 'Remaining');
    assert.equal(bills.remainingAmount, 7500);
  });

  it('filters by search query (title or note), category, amount range, and sorts', () => {
    const refDate = new Date(2026, 11, 11);

    const byNote = filterAndSortExpenses(
      SAMPLE_EXPENSES,
      { ...DEFAULT_FILTERS, datePreset: 'all', searchQuery: 'organic' },
      refDate
    );
    assert.equal(byNote.length, 1);
    assert.equal(byNote[0].id, 'e2');

    const sortedByAmountAsc = filterAndSortExpenses(
      SAMPLE_EXPENSES,
      {
        ...DEFAULT_FILTERS,
        datePreset: 'month',
        sortField: 'amount',
        sortDirection: 'asc',
        maxAmountMinor: 8000,
      },
      refDate
    );
    assert.deepEqual(
      sortedByAmountAsc.map((x) => x.id),
      ['e3', 'e2']
    );
  });
});
