import { useEffect, useRef, useState } from 'react';
import { FileText, Download, Printer, Save, Loader2, ArrowRight } from 'lucide-react';
import { Document, Packer, Paragraph } from 'docx';
import { saveAs } from 'file-saver';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { listNotes, createNote, type WorkspaceNote } from '@/lib/notesWorkspace';
import { teacherDocuments, documentKind, termFileContent } from '@/lib/teacherWorkspace';
import { printWorkspaceElement } from '@/lib/printWorkspace';

export default function TeacherTermFile({ onContinue }: { onContinue: (kind: string, source: string) => void }) {
  const [notes, setNotes] = useState<WorkspaceNote[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [title, setTitle] = useState(`Term 1 · ${new Date().getFullYear()}`);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  const load = async () => {
    setLoading(true); setError(false);
    try { setNotes(teacherDocuments(await listNotes())); } catch { setError(true); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);
  const selected = notes.filter(note => ids.includes(note.id));
  const content = termFileContent(title, selected);
  const exportWord = async () => {
    setBusy(true);
    try { saveAs(await Packer.toBlob(new Document({ sections: [{ children: content.split('\n').map(line => new Paragraph(line)) }] })), `${title}.docx`); }
    catch { toast.error('Could not export your term file'); }
    finally { setBusy(false); }
  };
  return <div className="space-y-6">
    <header className="space-y-2"><h2 className="text-2xl font-semibold">My Term File</h2><Input aria-label="Term file title" value={title} onChange={event => setTitle(event.target.value)} /></header>
    {loading ? <Loader2 role="status" aria-label="Loading term documents" className="h-5 w-5 animate-spin" /> : error ? <div role="alert"><p>Could not load documents.</p><Button variant="outline" onClick={load}>Retry</Button></div> : !notes.length ? <div className="py-12 text-center space-y-4"><FileText className="h-10 w-10 mx-auto text-muted-foreground" /><h3 className="text-xl font-medium">No teaching documents yet</h3><Button onClick={() => onContinue('scheme', '')}>Create a scheme of work<ArrowRight className="ml-2 h-4 w-4" /></Button></div> : <>
      <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setIds(ids.length === notes.length ? [] : notes.map(note => note.id))}>{ids.length === notes.length ? 'Clear selection' : 'Select all'}</Button><span className="self-center text-sm text-muted-foreground">{ids.length} selected</span></div>
      <div className="divide-y divide-border">{notes.map(note => <div key={note.id} className="py-4 flex items-start gap-3"><Checkbox aria-label={`Include ${note.title}`} checked={ids.includes(note.id)} onCheckedChange={checked => setIds(old => checked ? [...old, note.id] : old.filter(id => id !== note.id))} /><div className="flex-1 min-w-0"><p className="font-medium break-words">{note.title}</p><p className="mt-1 text-xs text-muted-foreground capitalize">{documentKind(note).replace(/-/g, ' ')} · {new Date(note.updated_at).toLocaleDateString()}</p></div>{['scheme', 'forecast'].includes(documentKind(note)) && <Button size="sm" variant="ghost" onClick={() => onContinue(documentKind(note) === 'scheme' ? 'forecast' : 'lesson-plan', note.content)} className="shrink-0 gap-2">{documentKind(note) === 'scheme' ? 'Forecast' : 'Lesson plan'}<ArrowRight className="h-4 w-4" /></Button>}</div>)}</div>
      <div className="flex flex-wrap gap-2 border-t border-border pt-4"><Button disabled={!selected.length || busy || !title.trim()} onClick={async () => { setBusy(true); try { await createNote({title, content, tags: ['workspace-document', 'term-file']}); toast.success('Term file saved'); } catch { toast.error('Could not save term file'); } finally { setBusy(false); } }}><Save className="mr-2 h-4 w-4" />Save term file</Button><Button variant="outline" disabled={!selected.length || busy} onClick={exportWord}><Download className="mr-2 h-4 w-4" />Word</Button><Button variant="outline" disabled={!selected.length} onClick={() => printWorkspaceElement(printRef.current)}><Printer className="mr-2 h-4 w-4" />Print / PDF</Button></div>
      {!!selected.length && <div className="workspace-paper prose prose-sm dark:prose-invert max-w-none break-words" ref={printRef}><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></div>}
    </>}
  </div>;
}