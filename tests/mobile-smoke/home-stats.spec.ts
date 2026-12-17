import { test, expect } from '@playwright/test';
import { averagePercent, formatFocus } from '../../src/lib/homeStatsRules';
test('empty graded work has no invented average', () => {
  expect(averagePercent([])).toBeNull();
  expect(averagePercent([{score: null, max: 100}])).toBeNull();
});
test('class scores compare different paper totals fairly and retain zero', () => {
  expect(averagePercent([{score: 8, max: 10}, {score: 40, max: 100}, {score: 0, max: 20}])).toBe(40);
});
test('zero recorded focus renders as zero hours and minutes', () => {
  expect(formatFocus(0)).toBe('0h 0m');
  expect(formatFocus(95)).toBe('1h 35m');
});
