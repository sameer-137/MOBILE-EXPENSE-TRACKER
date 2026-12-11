import type { SqlValue } from 'sql.js';
import { executeStatement, queryAll, queryOne } from '../db/database';
import type {
  CreateExpenseInput,
  Expense,
  PaymentMethod,
  TransactionType,
  UpdateExpenseInput,
} from '../types';

interface ExpenseRow extends Record<string, SqlValue> {
  id: string;
  title: string;
  amount: number;
  type: string;
  category_id: string;
  date: string;
  note: string | null;
  payment_method: string;
  created_at: string;
  updated_at: string;
}

function mapRowToExpense(row: ExpenseRow): Expense {
  return {
    id: String(row.id),
    title: String(row.title),
    amount: Number(row.amount),
    type: row.type as TransactionType,
    categoryId: String(row.category_id),
    date: String(row.date),
    note: row.note === null || row.note === undefined ? null : String(row.note),
    paymentMethod: row.payment_method as PaymentMethod,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Data access repository for Expense & Income rows in SQLite.
 * Screens and UI components must call this repository rather than executing SQL directly.
 */
export const ExpenseRepository = {
  async getAll(): Promise<Expense[]> {
    const rows = await queryAll<ExpenseRow>(
      `SELECT id, title, amount, type, category_id, date, note, payment_method, created_at, updated_at
       FROM expenses
       ORDER BY date DESC, created_at DESC;`
    );
    return rows.map(mapRowToExpense);
  },

  async getById(id: string): Promise<Expense | null> {
    const row = await queryOne<ExpenseRow>(
      `SELECT id, title, amount, type, category_id, date, note, payment_method, created_at, updated_at
       FROM expenses
       WHERE id = ?;`,
      [id]
    );
    return row ? mapRowToExpense(row) : null;
  },

  async create(input: CreateExpenseInput): Promise<Expense> {
    const id = generateId('exp');
    const nowIso = new Date().toISOString();
    const cleanTitle = input.title.trim();
    const cleanNote = input.note && input.note.trim().length > 0 ? input.note.trim() : null;

    await executeStatement(
      `INSERT INTO expenses
        (id, title, amount, type, category_id, date, note, payment_method, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        cleanTitle,
        Math.trunc(input.amount),
        input.type,
        input.categoryId,
        input.date,
        cleanNote,
        input.paymentMethod,
        nowIso,
        nowIso,
      ]
    );

    const created = await this.getById(id);
    if (!created) {
      throw new Error('Failed to verify newly created transaction.');
    }
    return created;
  },

  async update(input: UpdateExpenseInput): Promise<Expense> {
    const nowIso = new Date().toISOString();
    const cleanTitle = input.title.trim();
    const cleanNote = input.note && input.note.trim().length > 0 ? input.note.trim() : null;

    await executeStatement(
      `UPDATE expenses
       SET title = ?,
           amount = ?,
           type = ?,
           category_id = ?,
           date = ?,
           note = ?,
           payment_method = ?,
           updated_at = ?
       WHERE id = ?;`,
      [
        cleanTitle,
        Math.trunc(input.amount),
        input.type,
        input.categoryId,
        input.date,
        cleanNote,
        input.paymentMethod,
        nowIso,
        input.id,
      ]
    );

    const updated = await this.getById(input.id);
    if (!updated) {
      throw new Error('Transaction not found after update.');
    }
    return updated;
  },

  async delete(id: string): Promise<void> {
    await executeStatement('DELETE FROM expenses WHERE id = ?;', [id]);
  },

  async countByCategory(categoryId: string): Promise<number> {
    const row = await queryOne<{ cnt: number }>(
      'SELECT COUNT(*) AS cnt FROM expenses WHERE category_id = ?;',
      [categoryId]
    );
    return row ? Number(row.cnt) : 0;
  },
};
