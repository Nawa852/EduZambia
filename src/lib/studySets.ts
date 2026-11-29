import { z } from 'zod';

export const studyPackSchema = z.object({
  title: z.string().min(1), subject: z.string().default('General'), level: z.string().default('Not specified'),
  summary: z.string().min(1), keyPoints: z.array(z.string()).default([]),
  outline: z.array(z.object({ chapter: z.string(), lessons: z.array(z.string()) })).default([]),
  flashcards: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) })).default([]),
  quiz: z.array(z.object({ question: z.string(), options: z.array(z.string()).min(2), correct: z.number().int().nonnegative(), explanation: z.string().default('') }).refine(q => q.correct < q.options.length)).default([]),
  studyPlan: z.array(z.object({ day: z.number(), focus: z.string(), tasks: z.array(z.string()) })).default([]),
});
export interface StudyPack {
  title: string; subject: string; level: string; summary: string; keyPoints: string[];
  outline: { chapter:string; lessons:string[] }[];
  flashcards: {q:string;a:string}[];
  quiz: {question:string;options:string[];correct:number;explanation:string}[];
  studyPlan: {day:number;focus:string;tasks:string[]}[];
}
export function parseStudyPack(input: unknown): StudyPack { return studyPackSchema.parse(input) as StudyPack; }
export type Recall = 'unfamiliar' | 'learning' | 'familiar' | 'mastered';
export interface SavedStudySet { version: 1; kind: 'study-set'; pack: StudyPack; source: string; recall: Record<string, Recall>; quizScore?: number }
export function serializeStudySet(value: SavedStudySet) { return JSON.stringify(value); }
export function parseStudySet(content: string): SavedStudySet | null {
  try {
    const parsed = JSON.parse(content);
    if (parsed.kind !== 'study-set' || parsed.version !== 1) return null;
    const pack = studyPackSchema.safeParse(parsed.pack);
    if (!pack.success) return null;
    const recall = z.record(z.enum(['unfamiliar','learning','familiar','mastered'])).safeParse(parsed.recall || {});
    if (!recall.success) return null;
    return { version: 1, kind: 'study-set', pack: pack.data as StudyPack, source: typeof parsed.source === 'string' ? parsed.source : '', recall: recall.data, ...(typeof parsed.quizScore === 'number' ? { quizScore: parsed.quizScore } : {}) };
  } catch { return null; }
}
export function recallCounts(set: SavedStudySet) {
  const counts = { unfamiliar: 0, learning: 0, familiar: 0, mastered: 0 };
  set.pack.flashcards.forEach((_, i) => { counts[set.recall[String(i)] || 'unfamiliar']++; });
  return counts;
}
export function blankQuestion(answer: string) {
  const words = answer.trim().split(/\s+/);
  const index = words.findIndex(word=>word.replace(/[^a-z]/gi,'').length >= 5);
  if (index < 0) return null;
  const expected = words[index].replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi,'');
  words[index] = '________';
  return { question: words.join(' '), answer: expected };
}