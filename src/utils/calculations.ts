import type {
  Budget,
  Category,
  Expense,
  ExpenseFilterState,
  TransactionType,
} from '../types';
import { getDateRangeForPreset, toIsoDate } from './date';

export interface LedgerTotals {
  totalExpenses: number;
  totalIncome: number;
  netBalance: number;
  transactionCount: number;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  color: string;
  icon: Category['icon'];
  totalAmount: number;
  percentage: number;
  transactionCount: number;
}

export interface DailySeriesPoint {
  date: string;
  shortLabel: string;
  expenseTotal: number;
  incomeTotal: number;
}

export interface BudgetStatusItem {
  budgetId: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: Category['icon'];
  month: string;
  limitAmount: number;
  spentAmount: number;
  /** Positive when under/at limit, negative when over budget */
  remainingAmount: number;
  /** Percentage of budget consumed (may exceed 100) */
  percentUsed: number;
  status: 'within' | 'warning' | 'over';
  statusLabel: 'Remaining' | 'Near limit' | 'Over budget';
}

/**
 * Filters and sorts transactions purely in memory from the repository snapshot.
 */
export function filterAndSortExpenses(
  expenses: readonly Expense[],
  filters: ExpenseFilterState,
  referenceDate: Date = new Date()
): Expense[] {
  const { start, end } = getDateRangeForPreset(
    filters.datePreset,
    filters.customStartDate,
    filters.customEndDate,
    referenceDate
  );

  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  const filtered = expenses.filter((item) => {
    if (start && item.date < start) return false;
    if (end && item.date > end) return false;

    if (filters.type !== 'all' && item.type !== filters.type) {
      return false;
    }

    if (filters.categoryId !== 'all' && item.categoryId !== filters.categoryId) {
      return false;
    }

    if (
      filters.paymentMethod !== 'all' &&
      item.paymentMethod !== filters.paymentMethod
    ) {
      return false;
    }

    if (
      filters.minAmountMinor !== null &&
      item.amount < filters.minAmountMinor
    ) {
      return false;
    }

    if (
      filters.maxAmountMinor !== null &&
      item.amount > filters.maxAmountMinor
    ) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const titleMatch = item.title.toLowerCase().includes(normalizedQuery);
      const noteMatch = (item.note ?? '').toLowerCase().includes(normalizedQuery);
      if (!titleMatch && !noteMatch) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;
    if (filters.sortField === 'amount') {
      comparison = a.amount - b.amount;
    } else {
      comparison = a.date.localeCompare(b.date);
    }

    if (comparison === 0) {
      comparison = a.createdAt.localeCompare(b.createdAt);
    }

    return filters.sortDirection === 'asc' ? comparison : -comparison;
  });

  return sorted;
}

/**
 * Derives total expenses, total income, and net balance (in integer minor units).
 */
export function calculateTotals(expenses: readonly Expense[]): LedgerTotals {
  let totalExpenses = 0;
  let totalIncome = 0;

  for (const item of expenses) {
    if (item.type === 'expense') {
      totalExpenses += item.amount;
    } else {
      totalIncome += item.amount;
    }
  }

  return {
    totalExpenses,
    totalIncome,
    netBalance: totalIncome - totalExpenses,
    transactionCount: expenses.length,
  };
}

/**
 * Computes category-wise totals and percentage shares for a specific transaction type.
 */
export function calculateCategoryBreakdown(
  expenses: readonly Expense[],
  categories: readonly Category[],
  targetType: TransactionType = 'expense'
): CategoryBreakdownItem[] {
  const categoryMap = new Map<string, Category>();
  for (const cat of categories) {
    categoryMap.set(cat.id, cat);
  }

  const bucket = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;

  for (const item of expenses) {
    if (item.type !== targetType) continue;
    grandTotal += item.amount;
    const prev = bucket.get(item.categoryId) ?? { total: 0, count: 0 };
    bucket.set(item.categoryId, {
      total: prev.total + item.amount,
      count: prev.count + 1,
    });
  }

  const items: CategoryBreakdownItem[] = [];
  for (const [categoryId, stats] of bucket.entries()) {
    const cat = categoryMap.get(categoryId);
    const percentage =
      grandTotal > 0 ? Math.round((stats.total / grandTotal) * 1000) / 10 : 0;

    items.push({
      categoryId,
      categoryName: cat?.name ?? 'Uncategorized',
      color: cat?.color ?? '#64748B',
      icon: cat?.icon ?? 'tag',
      totalAmount: stats.total,
      percentage,
      transactionCount: stats.count,
    });
  }

  items.sort((a, b) => b.totalAmount - a.totalAmount);
  return items;
}

/**
 * Calculates totals for a single calendar date (YYYY-MM-DD).
 */
export function calculateDailyTotals(
  expenses: readonly Expense[],
  targetDate: string
): LedgerTotals {
  const matching = expenses.filter((item) => item.date === targetDate);
  return calculateTotals(matching);
}

/**
 * Calculates totals for a single calendar month (YYYY-MM).
 */
export function calculateMonthlyTotals(
  expenses: readonly Expense[],
  monthKey: string
): LedgerTotals {
  const matching = expenses.filter((item) => item.date.startsWith(`${monthKey}-`));
  return calculateTotals(matching);
}

/**
 * Generates a contiguous N-day expense vs income series ending on referenceDate.
 */
export function calculateDailySeries(
  expenses: readonly Expense[],
  daysCount: number = 7,
  referenceDate: Date = new Date()
): DailySeriesPoint[] {
  const byDate = new Map<string, { expense: number; income: number }>();

  for (const item of expenses) {
    const current = byDate.get(item.date) ?? { expense: 0, income: 0 };
    if (item.type === 'expense') {
      current.expense += item.amount;
    } else {
      current.income += item.amount;
    }
    byDate.set(item.date, current);
  }

  const points: DailySeriesPoint[] = [];
  for (let offset = daysCount - 1; offset >= 0; offset--) {
    const dayObj = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - offset
    );
    const iso = toIsoDate(dayObj);
    const shortLabel = dayObj.toLocaleDateString('en-US', {
      weekday: 'short',
    });
    const entry = byDate.get(iso) ?? { expense: 0, income: 0 };
    points.push({
      date: iso,
      shortLabel,
      expenseTotal: entry.expense,
      incomeTotal: entry.income,
    });
  }

  return points;
}

/**
 * Computes monthly budget consumption and remaining / over-budget indicators per category.
 */
export function calculateBudgetStatuses(
  budgets: readonly Budget[],
  expenses: readonly Expense[],
  categories: readonly Category[],
  monthKey: string
): BudgetStatusItem[] {
  const categoryMap = new Map<string, Category>();
  for (const cat of categories) {
    categoryMap.set(cat.id, cat);
  }

  const spentByCategory = new Map<string, number>();
  for (const item of expenses) {
    if (item.type !== 'expense') continue;
    if (!item.date.startsWith(`${monthKey}-`)) continue;
    spentByCategory.set(
      item.categoryId,
      (spentByCategory.get(item.categoryId) ?? 0) + item.amount
    );
  }

  const monthBudgets = budgets.filter((b) => b.month === monthKey);

  return monthBudgets
    .map((budget) => {
      const cat = categoryMap.get(budget.categoryId);
      const spentAmount = spentByCategory.get(budget.categoryId) ?? 0;
      const remainingAmount = budget.limitAmount - spentAmount;
      const percentUsed =
        budget.limitAmount > 0
          ? Math.round((spentAmount / budget.limitAmount) * 1000) / 10
          : 0;

      let status: BudgetStatusItem['status'] = 'within';
      let statusLabel: BudgetStatusItem['statusLabel'] = 'Remaining';

      if (spentAmount > budget.limitAmount) {
        status = 'over';
        statusLabel = 'Over budget';
      } else if (percentUsed >= 80) {
        status = 'warning';
        statusLabel = 'Near limit';
      }

      return {
        budgetId: budget.id,
        categoryId: budget.categoryId,
        categoryName: cat?.name ?? 'Uncategorized',
        categoryColor: cat?.color ?? '#64748B',
        categoryIcon: cat?.icon ?? 'tag',
        month: budget.month,
        limitAmount: budget.limitAmount,
        spentAmount,
        remainingAmount,
        percentUsed,
        status,
        statusLabel,
      };
    })
    .sort((a, b) => b.percentUsed - a.percentUsed);
}
