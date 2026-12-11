import type { SqlValue } from 'sql.js';
import {
  executeStatement,
  queryAll,
  queryOne,
  withTransaction,
} from '../db/database';
import { UNCATEGORIZED_CATEGORY_ID } from '../db/schema';
import type {
  Category,
  CategoryIconName,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../types';

interface CategoryRow extends Record<string, SqlValue> {
  id: string;
  name: string;
  color: string;
  icon: string;
  is_default: number;
}

function mapRowToCategory(row: CategoryRow): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    color: String(row.color),
    icon: String(row.icon) as CategoryIconName,
    isDefault: Number(row.is_default) === 1,
  };
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Data access repository for Category records.
 *
 * Category Deletion Policy:
 * Deleting a category that still owns transactions reassigns those transactions
 * atomically to the protected 'Uncategorized' ('cat_uncategorized') category inside
 * a SQLite transaction before removing the category row (respecting ON DELETE RESTRICT).
 * Any monthly budgets tied to the deleted category are removed via ON DELETE CASCADE.
 */
export const CategoryRepository = {
  async getAll(): Promise<Category[]> {
    const rows = await queryAll<CategoryRow>(
      `SELECT id, name, color, icon, is_default
       FROM categories
       ORDER BY CASE WHEN id = ? THEN 1 ELSE 0 END ASC, is_default DESC, name ASC;`,
      [UNCATEGORIZED_CATEGORY_ID]
    );
    return rows.map(mapRowToCategory);
  },

  async getById(id: string): Promise<Category | null> {
    const row = await queryOne<CategoryRow>(
      'SELECT id, name, color, icon, is_default FROM categories WHERE id = ?;',
      [id]
    );
    return row ? mapRowToCategory(row) : null;
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    const id = generateId('cat');
    await executeStatement(
      'INSERT INTO categories (id, name, color, icon, is_default) VALUES (?, ?, ?, ?, 0);',
      [id, input.name.trim(), input.color, input.icon]
    );
    const created = await this.getById(id);
    if (!created) {
      throw new Error('Failed to create category.');
    }
    return created;
  },

  async update(input: UpdateCategoryInput): Promise<Category> {
    await executeStatement(
      'UPDATE categories SET name = ?, color = ?, icon = ? WHERE id = ?;',
      [input.name.trim(), input.color, input.icon, input.id]
    );
    const updated = await this.getById(input.id);
    if (!updated) {
      throw new Error('Category not found after update.');
    }
    return updated;
  },

  async deleteCategory(id: string): Promise<{ reassignedCount: number }> {
    if (id === UNCATEGORIZED_CATEGORY_ID) {
      throw new Error('The Uncategorized fallback category cannot be deleted.');
    }

    return withTransaction((db) => {
      const countStmt = db.prepare(
        'SELECT COUNT(*) AS cnt FROM expenses WHERE category_id = ?;'
      );
      let reassignedCount = 0;
      try {
        countStmt.bind([id]);
        if (countStmt.step()) {
          const row = countStmt.getAsObject() as { cnt: number };
          reassignedCount = Number(row.cnt);
        }
      } finally {
        countStmt.free();
      }

      if (reassignedCount > 0) {
        const reassignStmt = db.prepare(
          'UPDATE expenses SET category_id = ?, updated_at = ? WHERE category_id = ?;'
        );
        try {
          reassignStmt.run([
            UNCATEGORIZED_CATEGORY_ID,
            new Date().toISOString(),
            id,
          ]);
        } finally {
          reassignStmt.free();
        }
      }

      const deleteStmt = db.prepare('DELETE FROM categories WHERE id = ?;');
      try {
        deleteStmt.run([id]);
      } finally {
        deleteStmt.free();
      }

      return { reassignedCount };
    });
  },
};
