import { z } from 'zod';

export const teachingGrades = ['ECE', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`), ...Array.from({ length: 6 }, (_, i) => `Form ${i + 1}`)];
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal(''));
const classSchema = z.object({ grade: z.string().min(1), stream: z.string().max(40).default(''), classTeacher: z.boolean().default(false), subjects: z.array(z.string().min(1)).default([]) });
const setupSchema = z.object({ version: z.literal(1), classes: z.array(classSchema).default([]), departments: z.array(z.string().min(1)).default([]), termName: z.string().max(60).default(''), opens: date.default(''), closes: date.default(''), hideChecklist: z.boolean().default(false), openedPlanToPrint: z.boolean().default(false) });
export type TeachingClass = z.infer<typeof classSchema>;
export type TeachingSetup = z.infer<typeof setupSchema>;
export const emptySetup: TeachingSetup = { version: 1, classes: [], departments: [], termName: '', opens: '', closes: '', hideChecklist: false, openedPlanToPrint: false };
export const SETUP_TAG = 'teaching-setup';

export function serializeSetup(setup: TeachingSetup) { return `Classes and subjects I teach\n\n${setup.classes.map(c => `- ${classLabel(c)}: ${c.subjects.join(', ') || 'no subjects chosen'}${c.classTeacher ? ' (class teacher)' : ''}`).join('\n')}\n\n<!--teaching-setup:${encodeURIComponent(JSON.stringify(setup))}-->`; }
export function parseSetup(content: string): TeachingSetup {
  const match = content.match(/<!--teaching-setup:([^]*?)-->/);
  if (!match) return emptySetup;
  try { const parsed = setupSchema.safeParse(JSON.parse(decodeURIComponent(match[1]))); return parsed.success ? parsed.data : emptySetup; } catch { return emptySetup; }
}
export function classLabel(c: Pick<TeachingClass, 'grade' | 'stream'>) { return c.stream.trim() ? `${c.grade} ${c.stream.trim()}` : c.grade; }
/** One entry per grade and stream: saving the same class again replaces it; a class with no subjects and no class-teacher role is rejected. */
export function upsertClass(classes: TeachingClass[], next: TeachingClass): TeachingClass[] {
  const clean = { ...next, stream: next.stream.trim(), subjects: [...new Set(next.subjects.map(s => s.trim()).filter(Boolean))] };
  if (!clean.subjects.length && !clean.classTeacher) throw new Error('Choose at least one subject, or tick class teacher');
  const key = classLabel(clean).toLowerCase();
  return [...classes.filter(c => classLabel(c).toLowerCase() !== key), clean];
}
/** The grade value curriculum records use for a teaching grade, when one exists. */
export function curriculumGrade(grade: string) { const m = grade.match(/^Grade (\d+)$/); return m ? m[1] : grade; }
/** Whole days from today to a date (negative once it has passed); null without a valid date. */
export function daysUntil(dateIso: string, todayIso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return null;
  const ms = Date.parse(`${dateIso}T00:00:00Z`) - Date.parse(`${todayIso}T00:00:00Z`);
  return Number.isFinite(ms) ? Math.round(ms / 86400000) : null;
}
export function daysText(days: number) { return days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : days > 0 ? `${days} days from today` : days === -1 ? 'Yesterday' : `${-days} days ago`; }
export function validateTerm(opens: string, closes: string): string | null { return opens && closes && closes <= opens ? 'The term must close after it opens' : null; }
export interface StartFacts { classes: number; lessonPlans: number; periods: number; schemes: number; openedPlanToPrint: boolean }
/** The five getting-started steps, each done only when the teacher's real records show it. */
export function startSteps(f: StartFacts) {
  return [
    { id: 'classes', label: 'Add your classes', done: f.classes > 0 },
    { id: 'lesson-plan', label: 'Make your first lesson plan', done: f.lessonPlans > 0 },
    { id: 'timetable', label: 'Put in your timetable', done: f.periods > 0 },
    { id: 'scheme', label: 'Make a scheme of work', done: f.schemes > 0 },
    { id: 'print', label: 'Print a lesson plan', done: f.lessonPlans > 0 && f.openedPlanToPrint },
  ] as const;
}
