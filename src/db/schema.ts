/**
 * SQLite schema definitions for EXPENSE TRACKER MOBILE.
 *
 * Design decisions:
 * 1. Monetary amounts are stored as INTEGER minor units (e.g., cents) with CHECK (amount > 0).
 * 2. Foreign keys are enforced via PRAGMA foreign_keys = ON.
 * 3. Category deletion rule:
 *    `expenses.category_id` uses `ON DELETE RESTRICT` to protect transaction integrity
 *    at the database constraint level. When deleting a user category via
 *    CategoryRepository.deleteCategory(), existing transactions are first reassigned
 *    inside an atomic SQLite transaction to the protected 'cat_uncategorized' category,
 *    while category-specific budgets cascade-delete via `ON DELETE CASCADE`.
 */

export const CURRENT_SCHEMA_VERSION = 2;

export const UNCATEGORIZED_CATEGORY_ID = 'cat_uncategorized';

export const PRAGMA_FOREIGN_KEYS_SQL = 'PRAGMA foreign_keys = ON;';

export const CREATE_SCHEMA_VERSION_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    applied_at TEXT NOT NULL
  );
`;

export const CREATE_CATEGORIES_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL UNIQUE CHECK(length(trim(name)) >= 1 AND length(trim(name)) <= 40),
    color TEXT NOT NULL,
    icon TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0 CHECK(is_default IN (0, 1))
  );
`;

export const CREATE_EXPENSES_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL CHECK(length(trim(title)) >= 3 AND length(trim(title)) <= 50),
    amount INTEGER NOT NULL CHECK(amount > 0),
    type TEXT NOT NULL CHECK(type IN ('expense', 'income')),
    category_id TEXT NOT NULL,
    date TEXT NOT NULL,
    note TEXT CHECK(note IS NULL OR length(note) <= 200),
    payment_method TEXT NOT NULL CHECK(
      payment_method IN ('Cash', 'Card', 'Bank Transfer', 'Digital Wallet', 'Other')
    ),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
  );
`;

export const CREATE_BUDGETS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS budgets (
    id TEXT PRIMARY KEY NOT NULL,
    category_id TEXT NOT NULL,
    month TEXT NOT NULL CHECK(length(month) = 7),
    limit_amount INTEGER NOT NULL CHECK(limit_amount > 0),
    UNIQUE(category_id, month),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  );
`;

export const CREATE_EXPENSES_DATE_INDEX_SQL = `
  CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
`;

export const CREATE_EXPENSES_CATEGORY_INDEX_SQL = `
  CREATE INDEX IF NOT EXISTS idx_expenses_category_id ON expenses(category_id);
`;

export const CREATE_BUDGETS_CATEGORY_MONTH_INDEX_SQL = `
  CREATE INDEX IF NOT EXISTS idx_budgets_category_month ON budgets(category_id, month);
`;

export const CORE_SCHEMA_STATEMENTS: readonly string[] = [
  CREATE_SCHEMA_VERSION_TABLE_SQL,
  CREATE_CATEGORIES_TABLE_SQL,
  CREATE_EXPENSES_TABLE_SQL,
  CREATE_BUDGETS_TABLE_SQL,
  CREATE_EXPENSES_DATE_INDEX_SQL,
  CREATE_EXPENSES_CATEGORY_INDEX_SQL,
  CREATE_BUDGETS_CATEGORY_MONTH_INDEX_SQL,
];
