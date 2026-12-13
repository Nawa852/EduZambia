import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Upload, ImagePlus, Eye, EyeOff, Layers, ListChecks, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

type Kind = 'past_paper' | 'teacher_resource' | 'learner_note';
type Question = { id: string; owner_id: string; subject: string | null; grade: string | null; year: number | null; paper_label: string | null; question_number: string | null; question: string; answer: string | null; marks: number | null; topic: string | null; diagram_path: string | null };

const toBase64 = (f: File) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] ?? ''); r.onerror = rej; r.readAsDataURL(f); });

export default function QuestionBank({ role }: { role: string }) {
  const { user } = useAuth();
  const isTeacher = ['teacher', 'institution', 'school_admin'].includes(role);
  const [kind, setKind] = useState<Kind>(isTeacher ? 'past_paper' : 'learner_note');
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState('');
  const [year, setYear] = useState('');
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<Question[]>([]);
  const [filter, setFilter] = useState('');
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [diagrams, setDiagrams] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<'list' | 'cards'>('list');
  const [card, setCard] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from('question_bank').select('id,owner_id,subject,grade,year,paper_label,question_number,question,answer,marks,topic,diagram_path').order('created_at', { ascending: false }).limit(500);
    setItems((data ?? []) as Question[]);
    const paths = (data ?? []).map(q => q.diagram_path).filter(Boolean) as string[];
    if (paths.length) {
      const { data: signed } = await supabase.storage.from('question-diagrams').createSignedUrls(paths, 3600);
      setDiagrams(Object.fromEntries((signed ?? []).flatMap(s => s.path && s.signedUrl ? [[s.path, s.signedUrl]] : [])));
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const visible = useMemo(() => { const f = filter.toLowerCase(); return items.filter(q => !f || [q.subject, q.grade, q.topic, q.question, String(q.year ?? '')].some(v => v?.toLowerCase().includes(f))); }, [items, filter]);

  const breakDown = async () => {
    if (!file && !text.trim()) { toast.error('Add a file or paste the text first.'); return; }
    if (file && file.size > 10_000_000) { toast.error('Files must be under 10 MB.'); return; }
    setBusy(true);
    try {
      const body: Record<string, unknown> = { kind, share: kind !== 'learner_note', subject: subject || undefined, grade: grade || undefined, year: year ? Number(year) : undefined };
      if (file) { body.file = await toBase64(file); body.mimeType = file.type || 'application/pdf'; body.filename = file.name; }
      if (text.trim()) body.text = text.trim();
      const { data, error } = await supabase.functions.invoke('document-breakdown', { body });
      if (error || data?.error) throw new Error(data?.error || 'This document could not be broken down.');
      toast.success(data.reused ? 'This document was already in the bank, so no AI was used.' : `${data.questions} questions added.`);
      setFile(null); setText(''); await load();
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };

  const addDiagram = async (q: Question, f: File) => {
    if (!user) return;
    const path = `${user.id}/${q.id}-${Date.now()}.${f.name.split('.').pop() || 'png'}`;
    const { error } = await supabase.storage.from('question-diagrams').upload(path, f);
    if (error) { toast.error('The diagram could not be uploaded.'); return; }
    const { error: ue } = await supabase.from('question_bank').update({ diagram_path: path }).eq('id', q.id);
    if (ue) { toast.error('The diagram could not be saved.'); return; }
    toast.success('Diagram added.'); await load();
  };

  const Diagram = ({ q }: { q: Question }) => q.diagram_path && diagrams[q.diagram_path] ? <img src={diagrams[q.diagram_path]} alt={`Diagram for question ${q.question_number ?? ''}`} className="mt-2 max-h-56 rounded-lg border object-contain" /> : null;
  const current = visible[card];

  return (
    <div className="space-y-5">
      <section className="space-y-3 border-b pb-4">
        <h3 className="font-semibold">Add a document</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Document type">
          {(isTeacher ? [['past_paper', 'Past paper'], ['teacher_resource', 'Teaching resource']] : [['learner_note', 'My notes']]).map(([k, l]) => (
            <Button key={k} size="sm" variant={kind === k ? 'default' : 'outline'} onClick={() => setKind(k as Kind)}>{l}</Button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Input aria-label="Subject" placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} />
          <Input aria-label="Grade or form" placeholder="Grade or form" value={grade} onChange={e => setGrade(e.target.value)} />
          <Input aria-label="Year" placeholder="Year" inputMode="numeric" value={year} onChange={e => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))} />
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed p-3 text-sm">
          <Upload className="h-4 w-4" /> {file ? file.name : 'Choose a PDF or photo'}
          <input type="file" accept="application/pdf,image/*" className="sr-only" onChange={e => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <Textarea aria-label="Or paste the text" placeholder="Or paste the text" rows={3} value={text} onChange={e => setText(e.target.value)} />
        <Button onClick={breakDown} disabled={busy}>{busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Breaking down…</> : 'Break into questions'}</Button>
        <p className="text-xs text-muted-foreground">Each document is processed once and saved. {kind === 'learner_note' ? 'Your notes stay private.' : 'Past papers and resources are shared with all users.'}</p>
        <p className="text-xs text-muted-foreground">AI answers are drafts, not official marking keys. Review questions and attach any missing diagrams before classroom use.</p>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <Input aria-label="Search questions" placeholder="Search by subject, grade, topic or year" value={filter} onChange={e => { setFilter(e.target.value); setCard(0); }} className="max-w-sm" />
        <Button size="sm" variant={mode === 'list' ? 'default' : 'outline'} onClick={() => setMode('list')}><ListChecks className="mr-1 h-4 w-4" />Q&amp;A</Button>
        <Button size="sm" variant={mode === 'cards' ? 'default' : 'outline'} onClick={() => { setMode('cards'); setCard(0); setFlipped(false); }} disabled={!visible.length}><Layers className="mr-1 h-4 w-4" />Flashcards</Button>
        <span className="text-sm text-muted-foreground">{visible.length} questions</span>
      </div>

      {!visible.length ? <p className="rounded-2xl border p-6 text-center text-sm text-muted-foreground">No questions yet. Add a past paper, resource or notes to start your bank.</p>
        : mode === 'cards' && current ? (
          <div className="space-y-3">
            <Button variant="outline" onClick={() => setFlipped(f => !f)} className="h-auto min-h-48 w-full flex-col items-start whitespace-normal rounded-lg p-6 text-left">
              <p className="mb-2 text-xs text-muted-foreground">{[current.subject, current.grade, current.year].filter(Boolean).join(' · ')} — {flipped ? 'Answer' : 'Question'} (tap to flip)</p>
              <p className="whitespace-pre-wrap">{flipped ? (current.answer || 'No answer saved.') : current.question}</p>
              {!flipped && <Diagram q={current} />}
            </Button>
            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={() => { setCard(c => Math.max(0, c - 1)); setFlipped(false); }} disabled={card === 0}><ChevronLeft className="h-4 w-4" />Previous</Button>
              <span className="text-sm">{card + 1} / {visible.length}</span>
              <Button variant="outline" size="sm" onClick={() => { setCard(c => Math.min(visible.length - 1, c + 1)); setFlipped(false); }} disabled={card >= visible.length - 1}>Next<ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            {visible.map(q => (
              <li key={q.id} className="rounded-2xl border p-4">
                <p className="text-xs text-muted-foreground">{[q.subject, q.grade, q.year, q.paper_label, q.topic].filter(Boolean).join(' · ')}{q.marks ? ` · ${q.marks} marks` : ''}</p>
                <p className="mt-1 whitespace-pre-wrap"><strong>{q.question_number ? `${q.question_number}. ` : ''}</strong>{q.question}</p>
                <Diagram q={q} />
                {shown[q.id] && <p className="mt-2 whitespace-pre-wrap rounded-lg bg-muted p-3 text-sm">{q.answer || 'No answer saved.'}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setShown(s => ({ ...s, [q.id]: !s[q.id] }))}>{shown[q.id] ? <><EyeOff className="mr-1 h-4 w-4" />Hide answer</> : <><Eye className="mr-1 h-4 w-4" />Show answer</>}</Button>
                  {q.owner_id === user?.id && (
                    <label className="inline-flex cursor-pointer items-center rounded-md px-3 text-sm hover:bg-muted"><ImagePlus className="mr-1 h-4 w-4" />{q.diagram_path ? 'Replace diagram' : 'Add diagram'}
                      <input type="file" accept="image/*" className="sr-only" onChange={e => { const f = e.target.files?.[0]; if (f) void addDiagram(q, f); }} />
                    </label>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}
