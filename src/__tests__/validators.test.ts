import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Category } from '../types/index.ts';
import {
  validateBudgetLimit,
  validateCategoryName,
  validateExpenseForm,
} from '../utils/validators.ts';

const VALID_CATEGORIES = new Set(['cat_food', 'cat_income']);
const REF_DATE = new Date(2026, 11, 11); // 2026-12-11

describe('form and domain validators', () => {
  it('validates a complete valid expense form', () => {
    const result = validateExpenseForm(
      {
        title: 'Lunch Cafe',
        amount: '18.50',
        type: 'expense',
        categoryId: 'cat_food',
        date: '2026-12-11',
        note: 'Team lunch',
        paymentMethod: 'Card',
      },
      VALID_CATEGORIES,
      REF_DATE
    );
    assert.equal(result.isValid, true);
    assert.equal(result.parsedAmountMinor, 1850);
    assert.deepEqual(result.errors, {});
  });

  it('rejects invalid amount, short/long title, future date, missing category, and long note', () => {
    const result = validateExpenseForm(
      {
        title: 'Hi',
        amount: '0.00',
        type: 'expense',
        categoryId: 'cat_unknown',
        date: '2026-12-12',
        note: 'x'.repeat(201),
        paymentMethod: 'Cash',
      },
      VALID_CATEGORIES,
      REF_DATE
    );
    assert.equal(result.isValid, false);
    assert.ok(result.errors.title);
    assert.ok(result.errors.amount);
    assert.ok(result.errors.categoryId);
    assert.ok(result.errors.date);
    assert.ok(result.errors.note);
  });

  it('rejects amounts with more than 2 decimal places', () => {
    const result = validateExpenseForm(
      {
        title: 'Coffee',
        amount: '4.125',
        type: 'expense',
        categoryId: 'cat_food',
        date: '2026-12-10',
        note: '',
        paymentMethod: 'Card',
      },
      VALID_CATEGORIES,
      REF_DATE
    );
    assert.equal(result.isValid, false);
    assert.ok(result.errors.amount);
  });

  it('validates unique category names case-insensitively', () => {
    const existing: Category[] = [
      { id: 'c1', name: 'Food', color: '#D97706', icon: 'utensils', isDefault: true },
    ];
    assert.equal(validateCategoryName('food', existing).isValid, false);
    assert.equal(validateCategoryName('Food', existing, 'c1').isValid, true);
    assert.equal(validateCategoryName('Travel', existing).isValid, true);
  });

  it('validates monthly budget limit', () => {
    assert.equal(validateBudgetLimit('0').isValid, false);
    assert.equal(validateBudgetLimit('250.75').parsedLimitMinor, 25075);
  });
});
