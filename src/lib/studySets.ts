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
export interface SavedStudySet { version: 1; kind: 'study-set'; pack: StudyPack; source: string; recall: Record<string, Recall>; quizScore?: number; planDone?: string[]; assignmentId?: string }
export function serializeStudySet(value: SavedStudySet) { return JSON.stringify(value); }
export function parseStudySet(content: string): SavedStudySet | null {
  try {
    const parsed = JSON.parse(content);
    if (parsed.kind !== 'study-set' || parsed.version !== 1) return null;
    const pack = studyPackSchema.safeParse(parsed.pack);
    if (!pack.success) return null;
    const recall = z.record(z.enum(['unfamiliar','learning','familiar','mastered'])).safeParse(parsed.recall || {});
    if (!recall.success) return null;
    return { version: 1, kind: 'study-set', pack: pack.data as StudyPack, source: typeof parsed.source === 'string' ? parsed.source : '', recall: recall.data, ...(typeof parsed.quizScore === 'number' ? { quizScore: parsed.quizScore } : {}), ...(Array.isArray(parsed.planDone) ? { planDone: parsed.planDone.filter((v: unknown) => typeof v === 'string') } : {}), ...(typeof parsed.assignmentId === 'string' && /^[0-9a-f-]{36}$/i.test(parsed.assignmentId) ? { assignmentId: parsed.assignmentId } : {}) };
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
/** Share of cards the learner rated familiar or mastered, as a whole percent. */
export function masteryPercent(set: SavedStudySet) {
  const c = recallCounts(set); const total = set.pack.flashcards.length;
  return total ? Math.round(((c.familiar + c.mastered) / total) * 100) : 0;
}
/** Cards still unfamiliar or learning, least known first. */
export function reviewQueue(set: SavedStudySet) {
  const state = (i: number) => set.recall[String(i)] || 'unfamiliar';
  const all = set.pack.flashcards.map((_, i) => i);
  return [...all.filter(i => state(i) === 'unfamiliar'), ...all.filter(i => state(i) === 'learning')];
}
/** Deleting a card keeps every other card's progress attached to the right card. */
export function removeCard(set: SavedStudySet, index: number): SavedStudySet {
  const recall: Record<string, Recall> = {};
  Object.entries(set.recall).forEach(([k, v]) => { const i = Number(k); if (i < index) recall[k] = v; else if (i > index) recall[String(i - 1)] = v; });
  return { ...set, recall, pack: { ...set.pack, flashcards: set.pack.flashcards.filter((_, i) => i !== index) } };
}
export function studyPreferences(difficulty: string, objectives: string, examDate: string, goal: string) {
  const lines = [difficulty && difficulty !== 'Standard' ? `Difficulty: ${difficulty}.` : '', objectives.trim() ? `Learning objectives: ${objectives.trim()}` : '', examDate ? `Exam date: ${examDate}. Make the study plan finish before this date.` : '', goal.trim() ? `Learner goal: ${goal.trim()}` : ''].filter(Boolean);
  return lines.length ? `Study preferences to follow:\n${lines.join('\n')}` : '';
}

/** What a learner's copy of an assigned set reports to the class teacher. */
export function assignmentProgress(set: SavedStudySet) {
  const c = recallCounts(set); const total = set.pack.flashcards.length; const questions = set.pack.quiz.length;
  return { cards_total: total, cards_known: c.familiar + c.mastered, mastery_percent: masteryPercent(set), quiz_percent: set.quizScore != null && questions ? Math.max(0, Math.min(100, Math.round(set.quizScore / questions * 100))) : null };
}
/** Class totals for one assignment: learners who started, and the average mastery among those who started. */
export function assignmentSummary(learnerIds: string[], progress: { student_id: string; mastery_percent: number }[]) {
  const started = progress.filter(p => learnerIds.includes(p.student_id));
  return { total: learnerIds.length, started: started.length, average: started.length ? Math.round(started.reduce((n, p) => n + p.mastery_percent, 0) / started.length) : 0 };
}
