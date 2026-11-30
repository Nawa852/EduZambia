import { z } from 'zod';
import type { WorkspaceNote } from './notesWorkspace';
import { manualTeacherSource, sourceText } from './teacherWorkspace';

const draftSchema = z.object({
  version: z.literal(1), title: z.string().min(1), body: z.string(), markingKey: z.string(),
  subject: z.string(), grade: z.string(), duration: z.string(), cover: z.boolean(),
  source: z.string(), brief: z.string(),
  provenance: z.object({url:z.string().nullable(),title:z.string().nullable(),status:z.string(),framework:z.string()}),
  setup: z.object({reading:z.string(),detail:z.string(),environment:z.string(),exercise:z.boolean(),homework:z.boolean(),date:z.string(),references:z.string(),term:z.string(),year:z.string(),classes:z.string()}).optional(),
  documentKind: z.string().optional(),
});
export interface TeacherDocumentDraft {
  version: 1; title: string; body: string; markingKey: string;
  subject: string; grade: string; duration: string; cover: boolean;
  source: string; brief: string;
  provenance: {url:string | null;title:string | null;status:string;framework:string};
  setup?: {reading:string;detail:string;environment:string;exercise:boolean;homework:boolean;date:string;references:string;term:string;year:string;classes:string};
  documentKind?: string;
}
export function saveTeacherDraft(draft: TeacherDocumentDraft) {
  const valid = draftSchema.parse(draft) as TeacherDocumentDraft;
  return `${valid.body}${valid.markingKey ? `\n\n## Marking key\n${valid.markingKey}` : ''}\n\n${sourceText(valid.provenance)}\n\n<!--teacher-draft:${encodeURIComponent(JSON.stringify(valid))}-->`;
}
export function restoreTeacherDraft(note: Pick<WorkspaceNote, 'title' | 'content'>): TeacherDocumentDraft {
  const match = note.content.match(/<!--teacher-draft:([^]*?)-->/);
  if (match) return draftSchema.parse(JSON.parse(decodeURIComponent(match[1]))) as TeacherDocumentDraft;
  const content = note.content.replace(/\n\nSource:([^]*?)$/, '');
  const [body, ...keys] = content.split(/\n\n## Marking key\n/);
  return {version:1,title:note.title || 'Teaching document',body,markingKey:keys.join('\n\n## Marking key\n'),subject:'',grade:'',duration:'40',cover:false,source:'',brief:'',provenance:manualTeacherSource};
}
export type ExportPart = 'document' | 'key' | 'both';
export function teacherExportText(draft: TeacherDocumentDraft, part: ExportPart) {
  const cover = draft.cover ? `ECZ-style practice paper\n${draft.subject} · ${draft.grade} · ${draft.duration} minutes\nCandidate name: ____________________\nCandidate number: ____________________\nPractice material — not issued or endorsed by ECZ\n\n` : '';
  return `${part !== 'key' ? `${cover}${draft.documentKind === 'assessment' ? '' : `# ${draft.title}\n\n`}${draft.body}\n\n` : ''}${part !== 'document' && draft.markingKey ? `# ${draft.title} · Marking key\n\n${draft.markingKey}\n\n` : ''}${sourceText(draft.provenance)}`;
}