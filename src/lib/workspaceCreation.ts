import { z } from 'zod';

// Synapse's own formats, not an asserted copy of Nzelu's private templates.
export const PAPER_TYPES = ['Topic quiz', 'Multiple choice', 'Short answer', 'Structured questions', 'Essay paper', 'True or false', 'Fill in the blanks', 'Matching pairs', 'Diagnostic test', 'Class test', 'Practical assessment', 'End-of-unit test', 'End-of-term exam', 'Mock exam'] as const;
export type CreationKind = 'assessment' | 'notes' | 'activities' | 'pictures' | 'forecast' | 'record' | 'lesson-plan' | 'content-map' | 'analysis-grid' | 'work-plan' | 'scheme';
export function sourceGrade(kind: CreationKind, selectedGrade?: string): string {
  if (selectedGrade) return selectedGrade;
  return kind === 'pictures' ? 'Early childhood (not secondary school)' : 'Not specified — do not invent a grade';
}

export const generatedDocumentSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(20),
  markingKey: z.string().default(''),
});

export function parseGeneratedDocument(text: string) {
  const data = generatedDocumentSchema.parse(JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '').trim()));
  if (!data.title || !data.body) throw new Error('The document is incomplete. Please generate again.');
  return { title: data.title, body: data.body, markingKey: data.markingKey ?? '' };
}

export function validateAssessmentSettings(questions: string, duration: string, totalMarks: string): string | null {
  const count = Number(questions);
  const minutes = Number(duration);
  const marks = Number(totalMarks);
  if (!Number.isInteger(count) || count < 1 || count > 60) return 'Use a whole question count from 1 to 60.';
  if (!Number.isFinite(minutes) || minutes < 1) return 'Use a positive duration.';
  if (!Number.isInteger(marks) || marks < count || marks > 500) return 'Total marks must be a whole number between the question count and 500.';
  return null;
}

export function canCreateForRole(role: string, kind: string) {
  return !['lesson-plan', 'scheme', 'forecast', 'record', 'results', 'term-file', 'classes', 'students', 'grading', 'timetable', 'content-map', 'analysis-grid', 'work-plan', 'sba', 'syllabus'].includes(kind) || ['teacher', 'institution', 'school_admin'].includes(role);
}

export function practiceCover(subject: string, grade: string, duration: string): string {
  return `ECZ-style practice paper\n${subject} · ${grade} · ${duration} minutes\nCandidate name: ____________________\nCandidate number: ____________________\nSynapse practice material — not issued or endorsed by ECZ`;
}