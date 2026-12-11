import { useMemo } from 'react';
import {
  calculateBudgetStatuses,
  calculateCategoryBreakdown,
  calculateDailySeries,
  calculateDailyTotals,
  calculateMonthlyTotals,
  calculateTotals,
  filterAndSortExpenses,
} from '../utils/calculations';
import { getMonthKey, getTodayIsoDate } from '../utils/date';
import { useAppStore } from './AppContext';

/**
 * Memoized selector returning transactions matching active filters and sort order.
 */
export function useFilteredExpenses() {
  const {
    state: { expenses, filters },
  } = useAppStore();

  return useMemo(
    () => filterAndSortExpenses(expenses, filters),
    [expenses, filters]
  );
}

/**
 * Memoized selector deriving total expenses, income, and net balance for active filters.
 */
export function useFilteredTotals() {
  const filtered = useFilteredExpenses();
  return useMemo(() => calculateTotals(filtered), [filtered]);
}

/**
 * Memoized selector deriving daily, monthly, 7-day trend, and budget statuses for Dashboard.
 */
export function useDashboardMetrics() {
  const {
    state: { expenses, categories, budgets },
  } = useAppStore();

  return useMemo(() => {
    const todayIso = getTodayIsoDate();
    const currentMonth = getMonthKey();

    const todayTotals = calculateDailyTotals(expenses, todayIso);
    const monthTotals = calculateMonthlyTotals(expenses, currentMonth);
    const weeklySeries = calculateDailySeries(expenses, 7);
    const monthExpenses = expenses.filter((e) =>
      e.date.startsWith(`${currentMonth}-`)
    );
    const categoryBreakdown = calculateCategoryBreakdown(
      monthExpenses,
      categories,
      'expense'
    );
    const budgetStatuses = calculateBudgetStatuses(
      budgets,
      expenses,
      categories,
      currentMonth
    );

    return {
      todayIso,
      currentMonth,
      todayTotals,
      monthTotals,
      weeklySeries,
      categoryBreakdown,
      budgetStatuses,
    };
  }, [expenses, categories, budgets]);
}
