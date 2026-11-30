import { test, expect } from '@playwright/test';
import { PAPER_TYPES, canCreateForRole, parseGeneratedDocument, practiceCover, sourceGrade } from '../../src/lib/workspaceCreation';
import { workspaceRedirect } from '../../src/lib/workspaceNavigation';
import { getNavigationByRole, getPrimaryNavigationByRole, matchesNavItem } from '../../src/components/Sidebar/sidebarConfig';
import { parseMarks, analyzeMarks, reviewPhotoMarks } from '../../src/lib/resultsAnalysis';

test('assessments offer fourteen distinct types including mock exams', () => {
  expect(new Set(PAPER_TYPES).size).toBe(14);
  expect(PAPER_TYPES).toContain('Mock exam');
});
test('early-childhood worksheets never receive the secondary-school default grade', () => {
  expect(sourceGrade('pictures')).toBe('Early childhood (not secondary school)');
  expect(sourceGrade('notes')).toBe('Not specified — do not invent a grade');
  expect(sourceGrade('assessment', 'Grade 9')).toBe('Grade 9');
});
test('student and teacher workspaces retain canonical workspace and account screens', () => {
  for (const role of ['student', 'teacher']) {
    for (const path of ['/dashboard', '/resources', '/community', '/profile']) expect(workspaceRedirect(role, path)).toBeNull();
    for (const path of ['/ai', '/practice', '/student/analytics']) expect(workspaceRedirect(role, path)).toBe('/dashboard');
  }
  expect(workspaceRedirect('guardian', '/family')).toBeNull();
  expect(workspaceRedirect('teacher', '/lesson-planner')).toBe('/dashboard?create=lesson-plan');
  expect(workspaceRedirect('student', '/lesson-planner')).toBe('/dashboard');
  expect(workspaceRedirect('teacher', '/teacher/classes')).toBe('/dashboard?create=classes');
  expect(workspaceRedirect('student', '/teacher/classes')).toBe('/dashboard');
  expect(workspaceRedirect('teacher', '/teacher/students')).toBe('/dashboard?create=students');
});
test('student navigation stays Studley while teachers use the supplied Nzelu tabs', () => {
  expect(getPrimaryNavigationByRole('student').map(item=>item.title)).toEqual(['Study Sets','Solve','Apps']);
  expect(getPrimaryNavigationByRole('teacher').map(item=>item.title)).toEqual(['Home','Documents','Create','Chatroom','Profile']);
  expect(getNavigationByRole('student')[1].items.slice(0,2).map(item=>item.title)).toEqual(['Resources','Community']);
});
test('workspace query selects exactly one primary tab and survives creation links', () => {
  const items = getPrimaryNavigationByRole('student');
  for (const [search, title] of [['?demo=1','Study Sets'],['?view=solve','Solve'],['?view=apps&create=notes','Apps']]) {
    expect(items.filter(item=>matchesNavItem('/dashboard',item,search)).map(item=>item.title)).toEqual([title]);
  }
  expect(items.filter(item=>matchesNavItem('/resources',item))).toEqual([]);
});
test('selected assessment cover includes candidate fields and paper duration for export', () => {
  const cover = practiceCover('Mathematics', 'Grade 12', '90');
  expect(cover).toContain('Mathematics · Grade 12 · 90 minutes');
  expect(cover).toContain('Candidate number: ____________________');
});
test('teacher planning and results are not exposed as student creation tools', () => {
  expect(canCreateForRole('student','lesson-plan')).toBe(false);
  expect(canCreateForRole('teacher','lesson-plan')).toBe(true);
  expect(canCreateForRole('student','assessment')).toBe(true);
  expect(canCreateForRole('student','term-file')).toBe(false);
  expect(canCreateForRole('student','students')).toBe(false);
  expect(canCreateForRole('teacher','term-file')).toBe(true);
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
test('photo marks preserve columns for review and reject ambiguous OCR tables', () => {
  const csv = reviewPhotoMarks('name  sex  subject  mark  maximum\nMwape Banda  F  Maths  0  20');
  expect(parseMarks(csv)[0]).toEqual({ name: 'Mwape Banda', sex: 'F', subject: 'Maths', mark: 0, maximum: 20 });
  expect(() => reviewPhotoMarks('Mwape Banda 0 20')).toThrow();
});
test('results normalize maximum marks and tie rankings at the selected pass threshold', () => {
  const rows=parseMarks('name,sex,subject,mark,maximum\nA,F,Math,8,10\nB,M,Math,80,100\nC,F,Math,4,10');
  const result=analyzeMarks(rows,50);
  expect(result.ranked.map(r=>r.rank)).toEqual([1,1,3]);
  expect(result.average).toBeCloseTo(66.6667,3);
  expect(result.passRate).toBeCloseTo(66.6667,3);
  expect(result.bySex.find(g=>g.name==='F')?.average).toBe(60);
});