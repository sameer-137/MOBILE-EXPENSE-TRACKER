import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  formatMinorCurrency,
  formatMinorToInputString,
  parseNonNegativeAmountToMinor,
  parsePositiveAmountToMinor,
} from '../utils/money.ts';

describe('money utilities (integer minor units)', () => {
  it('parses valid positive decimal amounts without floating-point drift', () => {
    assert.equal(parsePositiveAmountToMinor('12.50'), 1250);
    assert.equal(parsePositiveAmountToMinor('19.99'), 1999);
    assert.equal(parsePositiveAmountToMinor('0.1'), 10);
    assert.equal(parsePositiveAmountToMinor('0.01'), 1);
    assert.equal(parsePositiveAmountToMinor('500'), 50000);
    assert.equal(parsePositiveAmountToMinor('  42.05  '), 4205);
  });

  it('rejects zero, negative, malformed, and >2-decimal inputs', () => {
    assert.equal(parsePositiveAmountToMinor('0'), null);
    assert.equal(parsePositiveAmountToMinor('0.00'), null);
    assert.equal(parsePositiveAmountToMinor('-10.00'), null);
    assert.equal(parsePositiveAmountToMinor('12.345'), null);
    assert.equal(parsePositiveAmountToMinor('abc'), null);
    assert.equal(parsePositiveAmountToMinor(''), null);
  });

  it('parses non-negative filter bounds including zero', () => {
    assert.equal(parseNonNegativeAmountToMinor('0'), 0);
    assert.equal(parseNonNegativeAmountToMinor('0.00'), 0);
    assert.equal(parseNonNegativeAmountToMinor('25.5'), 2550);
    assert.equal(parseNonNegativeAmountToMinor(''), null);
  });

  it('formats minor units into INR currency strings accurately', () => {
    assert.equal(formatMinorCurrency(1250), '₹12.50');
    assert.equal(formatMinorCurrency(42500000), '₹4,25,000.00');
    assert.equal(formatMinorCurrency(8640, { type: 'expense' }), '-₹86.40');
    assert.equal(
      formatMinorCurrency(65000, { type: 'income', showPlusForIncome: true }),
      '+₹650.00'
    );
    assert.equal(formatMinorCurrency(-500), '-₹5.00');
  });

  it('formats minor units for form inputs', () => {
    assert.equal(formatMinorToInputString(1250), '12.50');
    assert.equal(formatMinorToInputString(5), '0.05');
    assert.equal(formatMinorToInputString(0), '0.00');
  });
});
