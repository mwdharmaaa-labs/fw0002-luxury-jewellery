import { describe, expect, it } from 'vitest';
import { formatCurrency, formatShortDate } from '@/core/format';

describe('format utilities', () => {
  it('formats USD cents without decimals', () => {
    expect(formatCurrency(1480000)).toBe('$14,800');
    expect(formatCurrency(690000)).toBe('$6,900');
    expect(formatCurrency(0)).toBe('$0');
  });

  it('formats ISO date strings cleanly', () => {
    expect(formatShortDate('2027-02-14')).toContain('2027');
    expect(formatShortDate('invalid-date')).toBe('invalid-date');
  });
});
