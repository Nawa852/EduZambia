import { test, expect } from '@playwright/test';
import { assessmentTemplateInstructions, type TeacherSetup } from '../../src/lib/teacherTemplates';
import { validateAssessmentSettings } from '../../src/lib/workspaceCreation';
import { learnerReport, parseMarks } from '../../src/lib/resultsAnalysis';
import { curriculumSourceText, studyCurriculumContext } from '../../src/lib/curriculumGrounding';
import type { CurriculumSelection } from '../../src/components/Curriculum/CurriculumPicker';
import { saveTeacherDraft, teacherExportText, type TeacherDocumentDraft } from '../../src/lib/teacherDocumentDraft';
import { assessmentSpecificationInstructions, officialAssessmentDefaults, type AssessmentSpecification } from '../../src/lib/assessmentSpecifications';

const setup: TeacherSetup = {
  school: 'Nalionwa Day Secondary', teacher: 'Nawa Mulope', tsNo: 'TS12345', department: 'Computer Science',
  subject: 'Computer Science', grade: 'Grade 12', duration: '90', date: '', reading: 'Standard', detail: 'Full plan',
  environment: 'Artificial', exercise: true, homework: true, references: '', term: '1', year: '2026', classes: '12A',
};

test('topic tests and mocks preserve the supplied Nzelu paper structure and exact mark total', () => {
  for (const type of ['Topic quiz', 'Mock exam']) {
    const prompt = assessmentTemplateInstructions(setup, type, '20', '100');
    expect(prompt).toContain('NALIONWA DAY SECONDARY');
    expect(prompt).toContain("Candidate's Name, Examination Number, Class and Date");
    expect(prompt).toContain("FOR EXAMINER'S USE ONLY table with exactly Section | Marks | Score columns");
    expect(prompt).toContain('model answer followed by a concise Marking pointer');
    expect(prompt).toContain('Create exactly 20 numbered questions worth exactly 100 marks');
    expect(prompt).toContain('separate markingKey must follow the same question numbering');
    expect(prompt).toContain('Put no answers in the learner paper');
  }
});

test('assessment settings enforce concrete question, duration and total-mark limits', () => {
  expect(validateAssessmentSettings('10', '40', '20')).toBeNull();
  expect(validateAssessmentSettings('0', '40', '20')).toBe('Use a whole question count from 1 to 60.');
  expect(validateAssessmentSettings('61', '40', '100')).toBe('Use a whole question count from 1 to 60.');
  expect(validateAssessmentSettings('10', '0', '20')).toBe('Use a positive duration.');
  expect(validateAssessmentSettings('10', '40', '9')).toBe('Total marks must be a whole number between the question count and 500.');
  expect(validateAssessmentSettings('10', '40', '501')).toBe('Total marks must be a whole number between the question count and 500.');
});

test('learner report cards aggregate subjects and apply the school pass threshold to the weighted total', () => {
  const rows = parseMarks('name,sex,subject,mark,maximum\nMwape,F,Mathematics,8,10\nMwape,F,Science,30,50\nChanda,M,Mathematics,4,10');
  const report = learnerReport(rows, 'Mwape', 50);
  expect(report.mark).toBe(38);
  expect(report.maximum).toBe(60);
  expect(report.percent).toBeCloseTo(63.3333, 3);
  expect(report.passed).toBe(true);
  expect(report.subjects.map(row => row.passed)).toEqual([true, true]);
  expect(learnerReport(rows, 'Chanda', 50).passed).toBe(false);
});

test('assessment export starts with the school paper rather than a duplicate generated title', () => {
  const draft: TeacherDocumentDraft = {
    version: 1, title: 'Mathematics Grade 9 Assessment', body: '# SYNAPSE TEST SECONDARY\n\nCandidate paper', markingKey: '1. Answer',
    subject: 'Mathematics', grade: 'Grade 9', duration: '40', cover: false, source: '', brief: '',
    provenance: { url: null, title: 'CDC Mathematics', status: 'syllabus_verified', framework: 'ECZ_2013' }, documentKind: 'assessment',
  };
  const restored = saveTeacherDraft(draft);
  expect(restored).toContain('documentKind');
  expect(teacherExportText(draft, 'document')).toMatch(/^# SYNAPSE TEST SECONDARY/);
  expect(teacherExportText(draft, 'key')).toContain('Marking key');
});

test('study packs retain exact syllabus topic, outcomes, page and source provenance', () => {
  const selection = {
    grade: '9',
    subject: { id: 'subject-1', grade: '9', code: 'MATH', name: 'Mathematics', framework: 'ECZ_2013', verification_status: 'syllabus_verified', syllabus_url: 'https://example.org/syllabus.pdf', source_title: 'CDC Mathematics Syllabus' },
    topic: { id: 'topic-1', subject_id: 'subject-1', title: 'Algebra', code: '9.4', objectives: ['Factorise algebraic expressions'], sort_order: 1, source_page: 23 },
    competence: null, topics: [], competences: [],
  } as CurriculumSelection;
  const context = studyCurriculumContext(selection);
  expect(context?.topic.code).toBe('9.4');
  expect(context?.topic.objectives).toEqual(['Factorise algebraic expressions']);
  expect(context?.topic.sourcePage).toBe(23);
  expect(curriculumSourceText(context)).toContain('Source URL: https://example.org/syllabus.pdf');
  expect(curriculumSourceText(context)).toContain('Verification: syllabus_verified');
  expect(studyCurriculumContext(null)).toBeNull();
});

const officialSpec: AssessmentSpecification = {
  id: 'spec-1', subject_name: 'English Language', exam_code: '1021', source_url: 'https://www.exams-council.org.zm/assessment.pdf',
  source_title: 'ECZ ECSEOL Assessment Schemes 2026', source_page: 19,
  specification: { facts: ['Section A: Language Structure - 20 marks'], final_examination: { duration_minutes: 150, total_marks: 100, item_count: 4, confidence: 'high' } },
};

test('only high-confidence official assessment values may be suggested', () => {
  expect(officialAssessmentDefaults(officialSpec)).toEqual({ duration: 150, totalMarks: 100, questions: 4 });
  expect(officialAssessmentDefaults({ ...officialSpec, specification: { final_examination: { duration_minutes: 120, confidence: 'review' } } })).toEqual({});
  expect(officialAssessmentDefaults(null)).toEqual({});
});

test('official assessment guidance preserves teacher settings and practice-paper status', () => {
  const prompt = assessmentSpecificationInstructions(officialSpec);
  expect(prompt).toContain("Keep the teacher's chosen question count, marks and duration");
  expect(prompt).toContain('PDF page 19');
  expect(prompt).toContain('Section A: Language Structure - 20 marks');
  expect(prompt).toContain('Do not reproduce ECZ exemplar questions or call this an ECZ-issued paper');
});
