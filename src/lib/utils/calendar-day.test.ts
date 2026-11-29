import { describe, expect, test } from 'bun:test';
import { addDays, todayIn } from './calendar-day';

describe('addDays', () => {
  test('crosses month, year and leap-day boundaries', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('todayIn', () => {
  test('uses the time zone, not UTC', () => {
    const now = new Date('2026-09-27T20:00:00Z');
    expect(todayIn('Asia/Ho_Chi_Minh', now)).toBe('2026-09-28');
    expect(todayIn('UTC', now)).toBe('2026-09-27');
  });
});
