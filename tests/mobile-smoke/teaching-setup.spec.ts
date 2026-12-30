import { test, expect } from '@playwright/test';
import { curriculumGrade, daysText, daysUntil, emptySetup, parseSetup, serializeSetup, startSteps, upsertClass, validateTerm } from '../../src/lib/teachingSetup';

test('school-opens countdown counts whole days', () => {
  expect(daysUntil('2027-01-11', '2026-12-29')).toBe(13);
  expect(daysText(13)).toBe('13 days from today');
  expect(daysText(0)).toBe('Today');
  expect(daysUntil('', '2026-12-29')).toBeNull();
  expect(validateTerm('2027-01-11', '2027-01-11')).toContain('close after');
  expect(validateTerm('2027-01-11', '2027-04-09')).toBeNull();
});
test('a class needs a subject or the class-teacher role, and saving it again replaces it', () => {
  expect(() => upsertClass([], { grade: 'Grade 11', stream: '', classTeacher: false, subjects: [] })).toThrow();
  const one = upsertClass([], { grade: 'Grade 11', stream: ' A ', classTeacher: false, subjects: ['Biology', 'Biology', ' Commerce '] });
  expect(one).toEqual([{ grade: 'Grade 11', stream: 'A', classTeacher: false, subjects: ['Biology', 'Commerce'] }]);
  const two = upsertClass(one, { grade: 'Grade 11', stream: 'a', classTeacher: true, subjects: [] });
  expect(two).toHaveLength(1); expect(two[0].classTeacher).toBe(true);
  expect(parseSetup(serializeSetup({ ...emptySetup, classes: two, opens: '2027-01-11' })).classes).toEqual(two);
  expect(parseSetup('plain note')).toEqual(emptySetup);
  expect(curriculumGrade('Grade 4')).toBe('4'); expect(curriculumGrade('Form 2')).toBe('Form 2');
});
test('start-here steps are done only from real records', () => {
  const none = startSteps({ classes: 0, lessonPlans: 0, periods: 0, schemes: 0, openedPlanToPrint: true });
  expect(none.filter(s => s.done)).toHaveLength(0);
  const some = startSteps({ classes: 2, lessonPlans: 1, periods: 0, schemes: 0, openedPlanToPrint: true });
  expect(some.filter(s => s.done).map(s => s.id)).toEqual(['classes', 'lesson-plan', 'print']);
});
