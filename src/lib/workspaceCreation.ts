import { z } from 'zod';

// Synapse's own formats, not an asserted copy of Nzelu's private templates.
export const PAPER_TYPES = ['Topic quiz', 'Multiple choice', 'Short answer', 'Structured questions', 'Essay paper', 'True or false', 'Fill in the blanks', 'Matching pairs', 'Diagnostic test', 'Class test', 'Practical assessment', 'End-of-unit test', 'End-of-term exam', 'Mock exam'] as const;
export type CreationKind = 'assessment' | 'notes' | 'activities' | 'pictures' | 'forecast' | 'record';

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

export function canCreateForRole(role: string, kind: string) {
  return !['lesson-plan', 'scheme', 'forecast', 'record', 'results'].includes(kind) || ['teacher', 'institution', 'school_admin'].includes(role);
}