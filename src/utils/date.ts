import type { DatePreset } from '../types';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Formats a Date object as local YYYY-MM-DD.
 */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's calendar date in local YYYY-MM-DD format.
 */
export function getTodayIsoDate(referenceDate: Date = new Date()): string {
  return toIsoDate(referenceDate);
}

/**
 * Returns the YYYY-MM month key for a given Date.
 */
export function getMonthKey(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Validates that a string is a real YYYY-MM-DD calendar date.
 */
export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

/**
 * Returns true when isoDate is strictly after the reference calendar date.
 */
export function isFutureIsoDate(
  isoDate: string,
  referenceDate: Date = new Date()
): boolean {
  if (!isValidIsoDate(isoDate)) {
    return false;
  }
  return isoDate > getTodayIsoDate(referenceDate);
}

/**
 * Computes inclusive [start, end] ISO bounds for a filter DatePreset.
 */
export function getDateRangeForPreset(
  preset: DatePreset,
  customStartDate: string,
  customEndDate: string,
  referenceDate: Date = new Date()
): { start: string | null; end: string | null } {
  const today = getTodayIsoDate(referenceDate);

  switch (preset) {
    case 'today':
      return { start: today, end: today };
    case 'week': {
      const startObj = new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate() - 6
      );
      return { start: toIsoDate(startObj), end: today };
    }
    case 'month': {
      const startObj = new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        1
      );
      return { start: toIsoDate(startObj), end: today };
    }
    case 'custom':
      return {
        start: isValidIsoDate(customStartDate) ? customStartDate : null,
        end: isValidIsoDate(customEndDate) ? customEndDate : null,
      };
    case 'all':
    default:
      return { start: null, end: null };
  }
}

/**
 * Formats an ISO YYYY-MM-DD string into a concise human-readable date label.
 */
export function formatDisplayDate(
  isoDate: string,
  referenceDate: Date = new Date()
): string {
  if (!isValidIsoDate(isoDate)) {
    return isoDate;
  }

  const today = getTodayIsoDate(referenceDate);
  if (isoDate === today) {
    return 'Today';
  }

  const yesterdayObj = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 1
  );
  if (isoDate === toIsoDate(yesterdayObj)) {
    return 'Yesterday';
  }

  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: y !== referenceDate.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Formats a YYYY-MM month key into "December 2026".
 */
export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Shifts a YYYY-MM month key forward or backward by deltaMonths.
 */
export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const shifted = new Date(y, m - 1 + deltaMonths, 1);
  return getMonthKey(shifted);
}
