import type { Database } from 'sql.js';
import {
  CREATE_BUDGETS_CATEGORY_MONTH_INDEX_SQL,
  CREATE_BUDGETS_TABLE_SQL,
  CREATE_CATEGORIES_TABLE_SQL,
  CREATE_EXPENSES_CATEGORY_INDEX_SQL,
  CREATE_EXPENSES_DATE_INDEX_SQL,
  CREATE_EXPENSES_TABLE_SQL,
  CREATE_SCHEMA_VERSION_TABLE_SQL,
} from './schema';
import {
  buildSampleBudgets,
  buildSampleExpenses,
  DEFAULT_CATEGORIES,
} from './seed';

export interface Migration {
  version: number;
  name: string;
  up: (db: Database) => void;
}

const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'create_core_tables_and_indexes',
    up: (db: Database) => {
      db.run(CREATE_CATEGORIES_TABLE_SQL);
      db.run(CREATE_EXPENSES_TABLE_SQL);
      db.run(CREATE_BUDGETS_TABLE_SQL);
      db.run(CREATE_EXPENSES_DATE_INDEX_SQL);
      db.run(CREATE_EXPENSES_CATEGORY_INDEX_SQL);
      db.run(CREATE_BUDGETS_CATEGORY_MONTH_INDEX_SQL);
    },
  },
  {
    version: 2,
    name: 'seed_default_categories_and_sample_ledger',
    up: (db: Database) => {
      const insertCat = db.prepare(
        `INSERT OR IGNORE INTO categories (id, name, color, icon, is_default)
         VALUES (?, ?, ?, ?, ?)`
      );
      try {
        for (const cat of DEFAULT_CATEGORIES) {
          insertCat.run([
            cat.id,
            cat.name,
            cat.color,
            cat.icon,
            cat.isDefault ? 1 : 0,
          ]);
        }
      } finally {
        insertCat.free();
      }

      const nowIso = new Date().toISOString();
      const insertExp = db.prepare(
        `INSERT OR IGNORE INTO expenses
          (id, title, amount, type, category_id, date, note, payment_method, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      try {
        for (const exp of buildSampleExpenses()) {
          insertExp.run([
            exp.id,
            exp.title,
            exp.amount,
            exp.type,
            exp.categoryId,
            exp.date,
            exp.note,
            exp.paymentMethod,
            nowIso,
            nowIso,
          ]);
        }
      } finally {
        insertExp.free();
      }

      const insertBudget = db.prepare(
        `INSERT OR IGNORE INTO budgets (id, category_id, month, limit_amount)
         VALUES (?, ?, ?, ?)`
      );
      try {
        for (const budget of buildSampleBudgets()) {
          insertBudget.run([
            budget.id,
            budget.categoryId,
            budget.month,
            budget.limitAmount,
          ]);
        }
      } finally {
        insertBudget.free();
      }
    },
  },
];

/**
 * Executes any unapplied schema migrations in order inside explicit transactions
 * and records each applied version in `schema_version`.
 */
export function runMigrations(db: Database): number {
  db.run(CREATE_SCHEMA_VERSION_TABLE_SQL);

  const versionResult = db.exec(
    'SELECT COALESCE(MAX(version), 0) AS current_version FROM schema_version;'
  );
  const currentVersion =
    versionResult.length > 0 && versionResult[0].values.length > 0
      ? Number(versionResult[0].values[0][0])
      : 0;

  let latestVersion = currentVersion;

  for (const migration of MIGRATIONS) {
    if (migration.version <= currentVersion) {
      continue;
    }

    db.run('BEGIN TRANSACTION;');
    try {
      migration.up(db);
      const recordStmt = db.prepare(
        'INSERT INTO schema_version (version, name, applied_at) VALUES (?, ?, ?);'
      );
      try {
        recordStmt.run([
          migration.version,
          migration.name,
          new Date().toISOString(),
        ]);
      } finally {
        recordStmt.free();
      }
      db.run('COMMIT;');
      latestVersion = migration.version;
    } catch (error) {
      db.run('ROLLBACK;');
      throw error;
    }
  }

  return latestVersion;
}
