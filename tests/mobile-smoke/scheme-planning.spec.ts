import { test, expect } from '@playwright/test';
import { autoSchemePlans, emptySchemePlans, schemePlanReady, schemePlanSelection } from '../../src/lib/schemePlanning';
import { teacherTemplateInstructions, type TeacherSetup } from '../../src/lib/teacherTemplates';
import type { CurriculumCompetence, CurriculumTopic } from '../../src/lib/curriculum';

const topics = [
  { id: 'topic-a', subject_id: 'subject', code: '12.4', title: 'Warehousing', objectives: ['Explain warehouses'], sort_order: 1, source_page: 10 },
  { id: 'topic-b', subject_id: 'subject', code: '12.2', title: 'Communication', objectives: ['Explain communication'], sort_order: 2, source_page: 12 },
] as CurriculumTopic[];
const competences = [
  { id: 'outcome-a', topic_id: 'topic-a', code: '12.4.1.1', title: 'Explain types of warehouses', sort_order: 1 },
  { id: 'outcome-b', topic_id: 'topic-a', code: '12.4.1.2', title: 'State warehouse functions', sort_order: 2 },
] as CurriculumCompetence[];

test('automatic scheme planning covers thirteen weeks in syllabus order without adding test weeks', () => {
  const plans = autoSchemePlans(topics, competences);
  expect(plans).toHaveLength(13);
  expect(plans[0].topicId).toBe('topic-a');
  expect(plans[12].topicId).toBe('topic-b');
  expect(plans.every(plan => plan.kind === 'Teaching')).toBe(true);
  expect(schemePlanReady(plans)).toBe(true);
});

test('weekly planning preserves the teacher-selected topic and exact outcomes', () => {
  const plans = emptySchemePlans();
  plans[0] = { ...plans[0], topicId: 'topic-a', competenceIds: ['outcome-b'] };
  const selection = schemePlanSelection(plans[0], topics, competences);
  expect(selection.topic?.code).toBe('12.4');
  expect(selection.competences.map(competence => competence.code)).toEqual(['12.4.1.2']);
  plans[1] = { ...plans[1], kind: 'Test', eventLabel: 'END OF TERM TEST', topicId: '', competenceIds: [] };
  expect(schemePlanReady(plans.slice(0, 2))).toBe(true);
  expect(schemePlanReady([{ ...plans[2], kind: 'Break', eventLabel: '' }])).toBe(false);
});

test('scheme template uses the uploaded ten-column Commerce layout', () => {
  const setup = {
    school: 'Nalionwa Day Secondary', teacher: 'Nawa Mulope', tsNo: 'TS1', department: 'Business Studies',
    subject: 'Commerce', grade: 'Grade 12', duration: '13 weeks', date: '', reading: 'Standard', detail: 'Full plan',
    environment: 'Artificial', exercise: true, homework: true, references: 'Commerce learner book', term: '3', year: '2026', classes: '12A',
  } as TeacherSetup;
  const prompt = teacherTemplateInstructions('scheme', setup);
  expect(prompt).toContain('CONTENT: KNOWLEDGE | SKILL | VALUES | TL/ METHODS | TL/ MATERIALS | REFERENCE');
  expect(prompt).toContain('Class Teacher and H.O.D.');
  expect(prompt).toContain('Leave breaks or tests unassigned unless the teacher explicitly schedules them');
});
