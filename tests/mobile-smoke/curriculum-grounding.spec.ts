import { test, expect } from '@playwright/test';
import { groundSchemeWeek } from '../../src/lib/curriculumGrounding';

test('source-checked schemes retain CDC topic codes outcomes and page provenance instead of generated placeholders', () => {
  const topic = { code: '9.6', title: 'Equations and inequations', objectives: ['Rearrange a formula to isolate a chosen variable.'], source_page: 22 };
  const week = groundSchemeWeek({topic: 'Invented algebra topic', specificOutcomes: 'Invented outcome', references: '', content: 'Practice equations'}, topic, 'CDC Mathematics 2013');
  expect(week.topic).toBe('9.6 Equations and inequations');
  expect(week.specificOutcomes).toBe(topic.objectives[0]);
  expect(week.references).toBe('CDC Mathematics 2013; PDF page 22');
  expect(week.content).toBe('Practice equations');
});