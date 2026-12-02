import { test, expect } from '@playwright/test';
import { gradeLabel, sortCurriculumGrades, sortCurriculumSubjects } from '../../src/lib/curriculumOrder';
import type { CurriculumSubject } from '../../src/lib/curriculum';

test('the full syllabus is ordered from ECE through Grade 6 and Forms 1–6', () => {
  expect(sortCurriculumGrades(['Form 6', '6', 'Form 1', '1', 'ECE 2', 'Form 5', '2'])).toEqual([
    'ECE 2', '1', '2', '6', 'Form 1', 'Form 5', 'Form 6',
  ]);
  expect(gradeLabel('6')).toBe('Grade 6');
  expect(gradeLabel('Form 6')).toBe('Form 6');
});

test('subjects stay within their grade and sort alphabetically for teachers', () => {
  const subject = (grade: string, name: string): CurriculumSubject => ({
    id: `${grade}-${name}`, grade, code: name.slice(0, 3).toUpperCase(), name,
    framework: 'CBC_2023', verification_status: 'syllabus_verified', syllabus_url: null, source_title: null,
  });
  expect(sortCurriculumSubjects([
    subject('Form 5', 'Physics'), subject('4', 'Science'), subject('1', 'Mathematics'),
    subject('4', 'English Language'), subject('Form 1', 'Biology'),
  ]).map(row => `${row.grade}:${row.name}`)).toEqual([
    '1:Mathematics', '4:English Language', '4:Science', 'Form 1:Biology', 'Form 5:Physics',
  ]);
});
