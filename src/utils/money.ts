import type { TransactionType } from '../types';

const AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/;
const ZERO_OR_MORE_PATTERN = /^\d+(?:\.\d{1,2})?$/;

/**
 * Parses a decimal currency string (e.g. "12.50") into integer minor units (1250)
 * using pure string arithmetic so IEEE-754 floating-point drift never occurs.
 * Returns null if the input is malformed, negative, has >2 decimal places, or is <= 0.
 */
export function parsePositiveAmountToMinor(rawInput: string): number | null {
  const trimmed = rawInput.trim();
  if (!AMOUNT_PATTERN.test(trimmed)) {
    return null;
  }

  const [wholePart, fractionPart = ''] = trimmed.split('.');
  const paddedFraction = fractionPart.padEnd(2, '0');
  const minor = Number(wholePart) * 100 + Number(paddedFraction);

  if (!Number.isSafeInteger(minor) || minor <= 0) {
    return null;
  }

  return minor;
}

/**
 * Parses a non-negative decimal currency string (including "0" / "0.00") into
 * integer minor units. Useful for min/max filter inputs.
 */
export function parseNonNegativeAmountToMinor(rawInput: string): number | null {
  const trimmed = rawInput.trim();
  if (!trimmed || !ZERO_OR_MORE_PATTERN.test(trimmed)) {
    return null;
  }

  const [wholePart, fractionPart = ''] = trimmed.split('.');
  const paddedFraction = fractionPart.padEnd(2, '0');
  const minor = Number(wholePart) * 100 + Number(paddedFraction);

  if (!Number.isSafeInteger(minor) || minor < 0) {
    return null;
  }

  return minor;
}

/**
 * Formats an integer minor-unit amount (e.g. 1250 paise) into a clean INR string ("₹12.50").
 */
export function formatMinorCurrency(
  minorUnits: number,
  options: {
    currencySymbol?: string;
    type?: TransactionType;
    showPlusForIncome?: boolean;
  } = {}
): string {
  const {
    currencySymbol = '₹',
    type,
    showPlusForIncome = false,
  } = options;

  const safeMinor = Math.trunc(minorUnits);
  const isNegative = safeMinor < 0;
  const absMinor = Math.abs(safeMinor);

  const whole = Math.floor(absMinor / 100);
  const paise = absMinor % 100;
  const formattedWhole = whole.toLocaleString('en-IN');
  const formattedPaise = String(paise).padStart(2, '0');
  const base = `${currencySymbol}${formattedWhole}.${formattedPaise}`;

  if (type === 'expense') {
    return `-${base}`;
  }
  if (type === 'income' && showPlusForIncome) {
    return `+${base}`;
  }
  if (isNegative) {
    return `-${base}`;
  }

  return base;
}

/**
 * Converts integer minor units into a plain editable decimal string (e.g. 1250 -> "12.50").
 */
export function formatMinorToInputString(minorUnits: number): string {
  const safeMinor = Math.max(0, Math.trunc(minorUnits));
  const whole = Math.floor(safeMinor / 100);
  const cents = safeMinor % 100;
  return `${whole}.${String(cents).padStart(2, '0')}`;
}
