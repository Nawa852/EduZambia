import { z } from 'zod';
import type { WorkspaceNote } from './notesWorkspace';

export const teacherDocumentKinds = ['lesson-plan', 'scheme', 'forecast', 'record', 'assessment', 'notes', 'activities', 'pictures'] as const;
export function teacherDocuments(notes: WorkspaceNote[]) {
  return notes.filter(note => note.tags.includes('workspace-document') && note.tags.some(tag => teacherDocumentKinds.includes(tag as typeof teacherDocumentKinds[number])));
}
export function documentKind(note: WorkspaceNote) {
  return teacherDocumentKinds.find(kind => note.tags.includes(kind)) ?? 'notes';
}
export function termFileContent(title: string, notes: WorkspaceNote[]) {
  return `# ${title}\n\n${notes.map(note => `# ${note.title || 'Untitled'}\n\n${note.content}`).join('\n\n---\n\n')}`;
}

const sourceSchema = z.object({ url: z.string().nullable(), title: z.string().nullable(), status: z.string(), framework: z.string() });
export type TeacherSource = z.infer<typeof sourceSchema>;
export const manualTeacherSource: TeacherSource = { url: null, title: null, status: 'Not verified', framework: 'Manually entered' };
export function sourceText(source: TeacherSource) {
  return `Source: ${source.title || source.framework}\n${source.url || 'User-provided content'}\nVerification: ${source.status}`;
}

/** Align AI teaching details to the exact, preassigned topic, never AI week indexes. */
export function scheduleTopics<T>(topics: T[], count: number): (T | undefined)[] {
  if (!topics.length || count < 1) return [];
  return Array.from({ length: count }, (_, index) => topics[Math.floor(index * topics.length / count)]);
}

export function attendanceSummary(rows: { status: string }[]) {
  return { present: rows.filter(row => row.status === 'present').length, absent: rows.filter(row => row.status === 'absent').length, late: rows.filter(row => row.status === 'late').length, records: rows.length };
}

export function validMark(score: string, maximum: number) {
  const value = Number(score);
  return score.trim() !== '' && Number.isFinite(value) && value >= 0 && value <= maximum;
}