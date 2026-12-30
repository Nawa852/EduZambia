import { test, expect } from '@playwright/test';
import { validatePeriod, weekStart, dayOfWeek, nextSchoolDay, timetableError, changeLabel } from '../../src/lib/schoolTimetable';

const first = { start_time: '08:00:00', end_time: '08:40:00' };
test('school periods cannot overlap, and back-to-back periods are allowed', () => {
  expect(validatePeriod('Period 2', '08:20', '09:00', [first])).toContain('overlaps');
  expect(validatePeriod('Period 2', '08:40', '09:20', [first])).toBeNull();
});
test('a school period needs a name and must end after it starts', () => {
  expect(validatePeriod(' ', '08:00', '08:40', [])).toContain('name');
  expect(validatePeriod('Period 1', '09:00', '08:40', [])).toContain('end after');
});
test('the timetable week starts on Monday and weekends roll to the next school day', () => {
  expect(weekStart('2026-12-30')).toBe('2026-12-28');
  expect(weekStart('2027-01-03')).toBe('2026-12-28');
  expect(dayOfWeek('2027-01-03')).toBe(7);
  expect(nextSchoolDay('2027-01-02')).toBe('2027-01-04');
  expect(nextSchoolDay('2026-12-30')).toBe('2026-12-30');
});
test('teacher, room and class double bookings are explained in plain words', () => {
  expect(timetableError('duplicate key value violates unique constraint "timetable_teacher_clash"')).toBe('That teacher already has a lesson in this period.');
  expect(timetableError('duplicate key value violates unique constraint "timetable_room_clash"')).toBe('That room is already in use in this period.');
  expect(timetableError('SUB_BUSY: That teacher already has a lesson in this period.')).toBe('That teacher already has a lesson in this period.');
});
test('a changed lesson is labelled for whoever is looking at it', () => {
  expect(changeLabel('none', 'learn', null, 'Mr Banda')).toBeNull();
  expect(changeLabel('cancelled', 'teach', null, 'Mr Banda')).toBe('Cancelled');
  expect(changeLabel('cover', 'cover', 'Ms Phiri', 'Mr Banda')).toBe('You cover for Mr Banda');
  expect(changeLabel('cover', 'learn', 'Ms Phiri', 'Mr Banda')).toBe('Cover: Ms Phiri');
});
