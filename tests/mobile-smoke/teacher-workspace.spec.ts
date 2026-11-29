import { test, expect } from '@playwright/test';
import { attendanceSummary, scheduleTopics, sourceText, termFileContent, manualTeacherSource, validMark } from '../../src/lib/teacherWorkspace';

test('parent update attendance uses recorded rows and never invented activity', () => {
  expect(attendanceSummary([])).toEqual({present:0,absent:0,late:0,records:0});
  expect(attendanceSummary([{status:'present'},{status:'late'},{status:'absent'},{status:'present'}])).toEqual({present:2,absent:1,late:1,records:4});
});
test('a short syllabus is assigned to every term week without missing or foreign topics', () => {
  const assigned = scheduleTopics(['Fractions','Algebra'],13);
  expect(assigned).toHaveLength(13);
  expect(assigned.slice(0,7)).toEqual(Array(7).fill('Fractions'));
  expect(assigned.slice(7)).toEqual(Array(6).fill('Algebra'));
  expect(scheduleTopics([],13)).toEqual([]);
});
test('source snapshots retain original evidence when setup selection changes', () => {
  const original = {url:'https://example.org/syllabus.pdf',title:'Mathematics syllabus',status:'syllabus_verified',framework:'OBC'};
  const text = sourceText(original);
  expect(text).toContain('https://example.org/syllabus.pdf');
  expect(text).toContain('Verification: syllabus_verified');
  expect(sourceText(manualTeacherSource)).toContain('Not verified');
});
test('term file includes only selected documents and retains their source text', () => {
  const selected = [{title:'Week 1',content:'Topic: Fractions\nSource: verified PDF'}];
  expect(termFileContent('Term 1',selected as Parameters<typeof termFileContent>[1])).toBe('# Term 1\n\n# Week 1\n\nTopic: Fractions\nSource: verified PDF');
});
test('released marks accept zero and never exceed the assignment maximum', () => {
  expect(validMark('0',20)).toBe(true);
  expect(validMark('20',20)).toBe(true);
  expect(validMark('21',20)).toBe(false);
  expect(validMark('-1',20)).toBe(false);
  expect(validMark('',20)).toBe(false);
});