import { test, expect } from '@playwright/test';
import { shareableDocument, copyOfShared, normaliseTeamCode, teamError } from '../../src/lib/teacherTeams';
import type { WorkspaceNote } from '../../src/lib/notesWorkspace';

const note = (tags: string[], content = 'Plan body') => ({ id: 'n', title: 'Fractions', content, tags } as unknown as WorkspaceNote);
test('only teacher documents can be shared with a team', () => {
  expect(shareableDocument(note(['workspace-document', 'lesson-plan']))).toEqual({ title: 'Fractions', kind: 'lesson-plan', content: 'Plan body', tags: ['workspace-document', 'lesson-plan'] });
  expect(typeof shareableDocument(note(['study-set']))).toBe('string');
  expect(typeof shareableDocument(note(['teacher-timetable']))).toBe('string');
  expect(typeof shareableDocument(note(['workspace-document', 'scheme'], '  '))).toBe('string');
});
test('a copy keeps only document tags and names the colleague', () => {
  expect(copyOfShared({ title: 'Fractions', kind: 'assessment', content: 'x' }, 'Mr Phiri')).toEqual({ title: 'Fractions (from Mr Phiri)', content: 'x', tags: ['workspace-document', 'assessment'] });
});
test('team codes are six capital letters or digits and errors read plainly', () => {
  expect(normaliseTeamCode(' ab-c2 3xyz')).toBe('ABC23X');
  expect(teamError(new Error('TEAM_CODE'))).toContain('No team has that code');
  expect(teamError({ message: 'TEAM_TEACHERS_ONLY' })).toContain('teacher accounts');
});
