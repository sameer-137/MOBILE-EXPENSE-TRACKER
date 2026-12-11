import type { SqlValue } from 'sql.js';
import { executeStatement, queryAll, queryOne } from '../db/database';
import type { Budget, UpsertBudgetInput } from '../types';

interface BudgetRow extends Record<string, SqlValue> {
  id: string;
  category_id: string;
  month: string;
  limit_amount: number;
}

function mapRowToBudget(row: BudgetRow): Budget {
  return {
    id: String(row.id),
    categoryId: String(row.category_id),
    month: String(row.month),
    limitAmount: Number(row.limit_amount),
  };
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Data access repository for monthly category Budget rows.
 */
export const BudgetRepository = {
  async getAll(): Promise<Budget[]> {
    const rows = await queryAll<BudgetRow>(
      'SELECT id, category_id, month, limit_amount FROM budgets ORDER BY month DESC;'
    );
    return rows.map(mapRowToBudget);
  },

  async getByMonth(month: string): Promise<Budget[]> {
    const rows = await queryAll<BudgetRow>(
      'SELECT id, category_id, month, limit_amount FROM budgets WHERE month = ?;',
      [month]
    );
    return rows.map(mapRowToBudget);
  },

  async upsert(input: UpsertBudgetInput): Promise<Budget> {
    const existing = await queryOne<BudgetRow>(
      'SELECT id, category_id, month, limit_amount FROM budgets WHERE category_id = ? AND month = ?;',
      [input.categoryId, input.month]
    );

    if (existing) {
      await executeStatement(
        'UPDATE budgets SET limit_amount = ? WHERE id = ?;',
        [Math.trunc(input.limitAmount), existing.id]
      );
      return {
        id: String(existing.id),
        categoryId: input.categoryId,
        month: input.month,
        limitAmount: Math.trunc(input.limitAmount),
      };
    }

    const id = generateId('bgt');
    await executeStatement(
      'INSERT INTO budgets (id, category_id, month, limit_amount) VALUES (?, ?, ?, ?);',
      [id, input.categoryId, input.month, Math.trunc(input.limitAmount)]
    );

    return {
      id,
      categoryId: input.categoryId,
      month: input.month,
      limitAmount: Math.trunc(input.limitAmount),
    };
  },

  async delete(id: string): Promise<void> {
    await executeStatement('DELETE FROM budgets WHERE id = ?;', [id]);
  },
};
