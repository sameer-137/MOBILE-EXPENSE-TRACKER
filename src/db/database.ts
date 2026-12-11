import initSqlJs, { type Database, type SqlValue } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { runMigrations } from './migrations';
import { PRAGMA_FOREIGN_KEYS_SQL } from './schema';
import {
  buildSampleBudgets,
  buildSampleExpenses,
  DEFAULT_CATEGORIES,
} from './seed';

const STORAGE_KEY = 'expense_tracker_mobile_sqlite_inr_v1';

let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Initializes the local SQLite database via sql.js (WebAssembly),
 * restores persisted binary state if available, enables foreign keys,
 * and runs any pending schema migrations.
 */
export async function getDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const SQL = await initSqlJs({
      locateFile: () => wasmUrl,
    });

    let db: Database;
    const saved =
      typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;

    if (saved) {
      try {
        const bytes = base64ToUint8Array(saved);
        db = new SQL.Database(bytes);
      } catch {
        db = new SQL.Database();
      }
    } else {
      db = new SQL.Database();
    }

    db.run(PRAGMA_FOREIGN_KEYS_SQL);
    runMigrations(db);
    dbInstance = db;
    persistDatabase(db);
    return db;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

/**
 * Persists the current SQLite binary image to localStorage.
 */
export function persistDatabase(db: Database | null = dbInstance): void {
  if (!db || typeof window === 'undefined') {
    return;
  }
  const binary = db.export();
  const encoded = uint8ArrayToBase64(binary);
  window.localStorage.setItem(STORAGE_KEY, encoded);
}

/**
 * Executes a callback inside an atomic SQLite transaction and persists on commit.
 */
export async function withTransaction<T>(
  operation: (db: Database) => T
): Promise<T> {
  const db = await getDatabase();
  db.run('BEGIN TRANSACTION;');
  try {
    const result = operation(db);
    db.run('COMMIT;');
    persistDatabase(db);
    return result;
  } catch (error) {
    db.run('ROLLBACK;');
    throw error;
  }
}

/**
 * Executes a parameterized SELECT query and returns typed row objects.
 */
export async function queryAll<T extends Record<string, SqlValue>>(
  sql: string,
  params: SqlValue[] = []
): Promise<T[]> {
  const db = await getDatabase();
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as T);
    }
    return rows;
  } finally {
    stmt.free();
  }
}

/**
 * Executes a parameterized SELECT query returning the first matching row or null.
 */
export async function queryOne<T extends Record<string, SqlValue>>(
  sql: string,
  params: SqlValue[] = []
): Promise<T | null> {
  const rows = await queryAll<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Executes a write statement (INSERT, UPDATE, DELETE) and persists the database.
 */
export async function executeStatement(
  sql: string,
  params: SqlValue[] = []
): Promise<void> {
  const db = await getDatabase();
  const stmt = db.prepare(sql);
  try {
    stmt.run(params);
  } finally {
    stmt.free();
  }
  persistDatabase(db);
}

/**
 * Clears all transactions and budgets while keeping default categories intact.
 */
export async function clearLedgerData(): Promise<void> {
  await withTransaction((db) => {
    db.run('DELETE FROM expenses;');
    db.run('DELETE FROM budgets;');
  });
}

/**
 * Restores default categories and sample transactions/budgets for testing or demoing.
 */
export async function resetToSampleData(): Promise<void> {
  await withTransaction((db) => {
    db.run('DELETE FROM expenses;');
    db.run('DELETE FROM budgets;');
    db.run('DELETE FROM categories;');

    const insertCat = db.prepare(
      'INSERT INTO categories (id, name, color, icon, is_default) VALUES (?, ?, ?, ?, ?)'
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
      `INSERT INTO expenses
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
      'INSERT INTO budgets (id, category_id, month, limit_amount) VALUES (?, ?, ?, ?)'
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
  });
}

/**
 * Returns the applied schema version rows for inspection in Settings.
 */
export async function getSchemaHistory(): Promise<
  Array<{ version: number; name: string; appliedAt: string }>
> {
  const rows = await queryAll<{
    version: number;
    name: string;
    applied_at: string;
  }>('SELECT version, name, applied_at FROM schema_version ORDER BY version ASC;');

  return rows.map((row) => ({
    version: Number(row.version),
    name: String(row.name),
    appliedAt: String(row.applied_at),
  }));
}
