import type { WorkspaceNote } from './notesWorkspace';
import { documentKind, teacherDocuments } from './teacherWorkspace';

export const TEAM_CONTENT_LIMIT = 400000;
export interface TeamDocumentDraft { title: string; kind: string; content: string; tags: string[] }

/** Only a teacher's own finished documents can be shared; Study Sets, timetables and private records cannot. */
export function shareableDocument(note: WorkspaceNote): TeamDocumentDraft | string {
  if (!teacherDocuments([note]).length) return 'Only lesson plans, schemes, notes, activity sheets and assessments can be shared.';
  if (!note.content.trim()) return 'This document is empty.';
  if (note.content.length > TEAM_CONTENT_LIMIT) return 'This document is too long to share.';
  const kind = documentKind(note);
  return { title: (note.title || 'Untitled').slice(0, 200), kind, content: note.content, tags: ['workspace-document', kind] };
}

/** A copy belongs to the teacher who took it and keeps only the document tags. */
export function copyOfShared(doc: { title: string; kind: string; content: string }, sharer: string) {
  return { title: `${doc.title} (from ${sharer})`.slice(0, 200), content: doc.content, tags: ['workspace-document', doc.kind] };
}

export const normaliseTeamCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

export function teamError(error: unknown) {
  const text = error instanceof Error ? error.message : typeof error === 'object' && error && 'message' in error ? String((error as { message: unknown }).message) : '';
  if (text.includes('TEAM_TEACHERS_ONLY')) return 'Teams are for teacher accounts.';
  if (text.includes('TEAM_NAME')) return 'Give the team a name of 2 to 80 letters.';
  if (text.includes('TEAM_LIMIT')) return 'You have started 10 teams already. Delete one to start another.';
  if (text.includes('TEAM_CODE')) return 'No team has that code. Check it with your colleague.';
  if (text.includes('TEAM_FULL')) return 'This team is full.';
  return 'That did not work. Check your connection and try again.';
}
