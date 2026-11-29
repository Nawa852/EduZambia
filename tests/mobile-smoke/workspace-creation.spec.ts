import { test, expect } from '@playwright/test';
import { PAPER_TYPES, canCreateForRole, parseGeneratedDocument } from '../../src/lib/workspaceCreation';
import { parseMarks, analyzeMarks } from '../../src/lib/resultsAnalysis';

test('assessments offer fourteen distinct types including mock exams', () => {
  expect(new Set(PAPER_TYPES).size).toBe(14);
  expect(PAPER_TYPES).toContain('Mock exam');
});
test('teacher planning and results are not exposed as student creation tools', () => {
  expect(canCreateForRole('student','lesson-plan')).toBe(false);
  expect(canCreateForRole('teacher','lesson-plan')).toBe(true);
  expect(canCreateForRole('student','assessment')).toBe(true);
});
test('generated document rejects empty output before saving', () => {
  expect(()=>parseGeneratedDocument('{"title":"Test","body":""}')).toThrow();
  expect(parseGeneratedDocument('{"title":"Test","body":"A complete topic explanation with examples."}').title).toBe('Test');
});
test('marks imports preserve zero and reject missing or out of range marks', () => {
  expect(parseMarks('name,mark,maximum\nLearner,0,20')[0].mark).toBe(0);
  expect(()=>parseMarks('name,mark\nLearner,')).toThrow();
  expect(()=>parseMarks('name,mark,maximum\nLearner,21,20')).toThrow();
});
test('results normalize maximum marks and tie rankings at the selected pass threshold', () => {
  const rows=parseMarks('name,sex,subject,mark,maximum\nA,F,Math,8,10\nB,M,Math,80,100\nC,F,Math,4,10');
  const result=analyzeMarks(rows,50);
  expect(result.ranked.map(r=>r.rank)).toEqual([1,1,3]);
  expect(result.average).toBeCloseTo(66.6667,3);
  expect(result.passRate).toBeCloseTo(66.6667,3);
  expect(result.bySex.find(g=>g.name==='F')?.average).toBe(60);
});