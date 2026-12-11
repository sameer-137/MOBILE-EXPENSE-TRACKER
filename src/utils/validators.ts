import type { Category, PaymentMethod, TransactionType } from '../types';
import { isFutureIsoDate, isValidIsoDate } from './date';
import { parsePositiveAmountToMinor } from './money';

export interface ExpenseFormValues {
  title: string;
  amount: string;
  type: TransactionType;
  categoryId: string;
  date: string;
  note: string;
  paymentMethod: PaymentMethod;
}

export interface ExpenseFormErrors {
  title?: string;
  amount?: string;
  categoryId?: string;
  date?: string;
  note?: string;
}

export interface ExpenseValidationResult {
  isValid: boolean;
  errors: ExpenseFormErrors;
  parsedAmountMinor: number | null;
}

const MAX_TITLE_LEN = 50;
const MIN_TITLE_LEN = 3;
const MAX_NOTE_LEN = 200;
const MAX_AMOUNT_MINOR = 9_999_999_999; // ₹9,99,99,999.99

/**
 * Validates the Add/Edit Expense & Income form according to strict business rules:
 * - amount > 0 with at most 2 decimals
 * - title required, 3–50 characters
 * - date required, valid YYYY-MM-DD, not in the future
 * - categoryId required and must match an existing category
 * - note optional, max 200 characters
 */
export function validateExpenseForm(
  values: ExpenseFormValues,
  validCategoryIds: ReadonlySet<string>,
  referenceDate: Date = new Date()
): ExpenseValidationResult {
  const errors: ExpenseFormErrors = {};

  const trimmedTitle = values.title.trim();
  if (!trimmedTitle) {
    errors.title = 'Title is required.';
  } else if (trimmedTitle.length < MIN_TITLE_LEN) {
    errors.title = `Title must be at least ${MIN_TITLE_LEN} characters.`;
  } else if (trimmedTitle.length > MAX_TITLE_LEN) {
    errors.title = `Title must be ${MAX_TITLE_LEN} characters or fewer.`;
  }

  const parsedAmountMinor = parsePositiveAmountToMinor(values.amount);
  if (!values.amount.trim()) {
    errors.amount = 'Amount is required.';
  } else if (parsedAmountMinor === null) {
    errors.amount = 'Enter an amount greater than 0 with at most 2 decimals.';
  } else if (parsedAmountMinor > MAX_AMOUNT_MINOR) {
    errors.amount = 'Amount exceeds maximum allowed limit.';
  }

  if (!values.categoryId || !validCategoryIds.has(values.categoryId)) {
    errors.categoryId = 'Please select a valid category.';
  }

  if (!values.date.trim()) {
    errors.date = 'Date is required.';
  } else if (!isValidIsoDate(values.date)) {
    errors.date = 'Enter a valid date (YYYY-MM-DD).';
  } else if (isFutureIsoDate(values.date, referenceDate)) {
    errors.date = 'Date cannot be in the future.';
  }

  if (values.note.length > MAX_NOTE_LEN) {
    errors.note = `Note cannot exceed ${MAX_NOTE_LEN} characters.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsedAmountMinor,
  };
}

export interface CategoryValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates category creation/renaming (non-empty 1–40 chars, case-insensitive unique).
 */
export function validateCategoryName(
  name: string,
  existingCategories: readonly Category[],
  editingCategoryId?: string
): CategoryValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { isValid: false, error: 'Category name is required.' };
  }
  if (trimmed.length > 40) {
    return {
      isValid: false,
      error: 'Category name must be 40 characters or fewer.',
    };
  }

  const duplicate = existingCategories.some(
    (cat) =>
      cat.id !== editingCategoryId &&
      cat.name.trim().toLowerCase() === trimmed.toLowerCase()
  );

  if (duplicate) {
    return { isValid: false, error: 'A category with this name already exists.' };
  }

  return { isValid: true };
}

/**
 * Validates a monthly category budget limit (> 0, <= 2 decimal places).
 */
export function validateBudgetLimit(rawAmount: string): {
  isValid: boolean;
  error?: string;
  parsedLimitMinor: number | null;
} {
  const parsedLimitMinor = parsePositiveAmountToMinor(rawAmount);
  if (!rawAmount.trim()) {
    return {
      isValid: false,
      error: 'Budget limit is required.',
      parsedLimitMinor: null,
    };
  }
  if (parsedLimitMinor === null) {
    return {
      isValid: false,
      error: 'Enter a limit greater than 0 with at most 2 decimals.',
      parsedLimitMinor: null,
    };
  }
  if (parsedLimitMinor > MAX_AMOUNT_MINOR) {
    return {
      isValid: false,
      error: 'Budget limit exceeds maximum allowed value.',
      parsedLimitMinor: null,
    };
  }
  return { isValid: true, parsedLimitMinor };
}
