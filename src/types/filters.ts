import type { PaymentMethod, TransactionType } from './models';

export type DatePreset = 'today' | 'week' | 'month' | 'custom' | 'all';

export type SortField = 'date' | 'amount';

export type SortDirection = 'asc' | 'desc';

export interface ExpenseFilterState {
  datePreset: DatePreset;
  customStartDate: string;
  customEndDate: string;
  categoryId: string | 'all';
  paymentMethod: PaymentMethod | 'all';
  type: TransactionType | 'all';
  /** Minimum amount filter in minor units (cents) or null */
  minAmountMinor: number | null;
  /** Maximum amount filter in minor units (cents) or null */
  maxAmountMinor: number | null;
  searchQuery: string;
  sortField: SortField;
  sortDirection: SortDirection;
}
