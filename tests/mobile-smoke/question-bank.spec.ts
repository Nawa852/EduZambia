import { test, expect } from '@playwright/test';
import { documentHash, shouldShare } from '../../supabase/functions/document-breakdown/rules';
import { teacherToolDefinitions } from '../../src/lib/teacherTemplates';

test('teachers can open the question bank from assessment tools', () => {
  expect(teacherToolDefinitions.find(tool => tool.id === 'question-bank')?.group).toBe('Assessment');
});

test('learner notes remain private even when sharing is requested', () => {
  expect(shouldShare('learner_note', true)).toBe(false);
});
test('teacher past papers may be shared when requested', () => {
  expect(shouldShare('past_paper', true)).toBe(true);
  expect(shouldShare('past_paper', false)).toBe(false);
});
test('same uploaded document gets the same cache key for credit-free reuse', async () => {
  expect(await documentHash('past_paper', 'Question 1: 2 + 2?', ''))
    .toBe(await documentHash('past_paper', 'Question 1: 2 + 2?', ''));
  expect(await documentHash('past_paper', 'Question 1: 2 + 2?', ''))
    .not.toBe(await documentHash('past_paper', 'Question 1: 3 + 3?', ''));
});
test('private notes and shared papers do not collide in the cache', async () => {
  expect(await documentHash('learner_note', 'Photosynthesis')).not.toBe(await documentHash('past_paper', 'Photosynthesis'));
});