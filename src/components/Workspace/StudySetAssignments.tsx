import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, ChevronRight, Loader2, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createNote, listNotes, type WorkspaceNote } from '@/lib/notesWorkspace';
import { assignmentSummary, parseStudyPack, serializeStudySet, type SavedStudySet } from '@/lib/studySets';

const today = () => new Date().toLocaleDateString('en-CA');
const due = (d: string | null) => (d ? `Due ${new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}` : 'No due date');
const useMyClasses = (enabled: boolean) => { const { user } = useAuth(); return useQuery({ queryKey: ['my-classes', user?.id], enabled: !!user && enabled, queryFn: async () => { const { data, error } = await supabase.from('classes').select('id,name').eq('teacher_id', user!.id).eq('archived', false).order('name').order('id').limit(200); if (error) throw error; return data; } }); };

/** Teacher: send a copy of this Study Set to one class. */
export function AssignStudySet({ set }: { set: SavedStudySet }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false), [classId, setClassId] = useState(''), [date, setDate] = useState(''), [note, setNote] = useState('');
  const classes = useMyClasses(open);
  const assign = useMutation({
    mutationFn: async () => {
      if (!classId) throw new Error('Choose a class');
      if (date && date < today()) throw new Error('The due date cannot be in the past');
      if (!set.pack.flashcards.length && !set.pack.quiz.length) throw new Error('Add at least one flashcard or quiz question first');
      const { error } = await supabase.from('study_set_assignments').insert({ class_id: classId, title: set.pack.title, subject: set.pack.subject, pack: set.pack as unknown as Json, instructions: note.trim(), due_date: date || null });
      if (error) throw error;
    },
    onSuccess: async () => { setOpen(false); setNote(''); setDate(''); await qc.invalidateQueries({ queryKey: ['class-study-assignments'] }); toast.success('Assigned. Learners in the class have been notified.'); },
    onError: e => toast.error(e.message),
  });
  return <>
    <Button variant="outline" className="gap-2" onClick={() => setOpen(true)}><Send className="h-4 w-4" />Assign to class</Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Assign to a class</DialogTitle><DialogDescription>Learners get their own copy of “{set.pack.title}”. Later edits to your set do not change it.</DialogDescription></DialogHeader>
      {classes.isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : classes.isError ? <p role="alert">Could not load your classes.</p> : !classes.data?.length ? <p className="text-sm">You have no classes yet. Create one under Classes, then share its join code with learners.</p>
        : <form className="space-y-4" onSubmit={e => { e.preventDefault(); assign.mutate(); }}>
          <Select value={classId} onValueChange={setClassId}><SelectTrigger aria-label="Class"><SelectValue placeholder="Choose a class" /></SelectTrigger><SelectContent>{classes.data.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select>
          <label className="block text-sm space-y-2">Due date (optional)<Input type="date" aria-label="Due date" min={today()} value={date} onChange={e => setDate(e.target.value)} /></label>
          <Textarea aria-label="Instructions for learners" placeholder="Instructions for learners (optional)" maxLength={2000} value={note} onChange={e => setNote(e.target.value)} />
          <Button type="submit" disabled={assign.isPending || !classId} className="w-full bg-brand-gradient rounded-full">{assign.isPending ? 'Assigning…' : 'Assign study set'}</Button>
        </form>}
    </DialogContent></Dialog>
  </>;
}

/** Learner: study sets teachers assigned to my classes. */
export function AssignedToMe({ onOpen }: { onOpen: (note: WorkspaceNote) => void }) {
  const { user } = useAuth(); const qc = useQueryClient();
  const list = useQuery({ queryKey: ['assigned-study-sets', user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from('study_set_assignments').select('id,title,subject,instructions,due_date,created_at,study_set_assignment_progress(note_id,mastery_percent,student_id)').neq('teacher_id', user!.id).order('created_at', { ascending: false }).order('id').limit(50);
    if (error) throw error; return data;
  } });
  const start = useMutation({
    mutationFn: async (a: { id: string; note_id: string | null }) => {
      if (a.note_id) { const mine = (await listNotes()).find(n => n.id === a.note_id); if (mine) return mine; }
      const { data, error } = await supabase.from('study_set_assignments').select('pack,subject').eq('id', a.id).single();
      if (error) throw error;
      const pack = parseStudyPack(data.pack);
      const note = await createNote({ title: pack.title, content: serializeStudySet({ version: 1, kind: 'study-set', pack, source: '', recall: {}, assignmentId: a.id }), tags: ['study-set', pack.subject], icon: '📚' });
      const { error: pe } = await supabase.from('study_set_assignment_progress').upsert({ assignment_id: a.id, note_id: note.id, cards_total: pack.flashcards.length, updated_at: new Date().toISOString() }, { onConflict: 'assignment_id,student_id' });
      if (pe) throw pe;
      return note;
    },
    onSuccess: async note => { await qc.invalidateQueries({ queryKey: ['assigned-study-sets'] }); onOpen(note); },
    onError: e => toast.error(e.message || 'Could not open this study set'),
  });
  if (list.isLoading || (!list.isError && !list.data?.length)) return null;
  return <section aria-label="Assigned by your teacher" className="space-y-3">
    <h2 className="text-lg font-semibold flex items-center gap-2"><span aria-hidden="true">📌</span>Assigned by your teacher</h2>
    {list.isError ? <div role="alert" className="home-card p-4 flex items-center gap-3"><p className="text-sm flex-1">Could not load your assigned study sets.</p><Button variant="outline" onClick={() => list.refetch()}>Retry</Button></div>
      : list.data!.map(a => { const mine = a.study_set_assignment_progress.find(p => p.student_id === user!.id); return <Button key={a.id} variant="outline" disabled={start.isPending} onClick={() => start.mutate({ id: a.id, note_id: mine?.note_id ?? null })} className="home-card w-full h-auto p-4 justify-between gap-3 text-left whitespace-normal">
        <span className="min-w-0"><span className="block font-semibold break-words">{a.title}</span><span className="block text-xs font-normal text-muted-foreground mt-1">{a.subject} · {due(a.due_date)} · {mine ? `${mine.mastery_percent}% mastered` : 'Not started'}</span>{a.instructions && <span className="block text-sm font-normal mt-2 break-words">{a.instructions}</span>}</span>
        <span className="flex items-center gap-1 text-primary shrink-0">{start.isPending && start.variables?.id === a.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{mine ? 'Continue' : 'Start'}<ChevronRight className="h-4 w-4" /></>}</span>
      </Button>; })}
  </section>;
}

/** Teacher: who has started each assigned set and how far they are. */
export function ClassStudyProgress() {
  const { user } = useAuth(); const qc = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const classes = useMyClasses(true);
  const list = useQuery({ queryKey: ['class-study-assignments', user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from('study_set_assignments').select('id,class_id,title,subject,due_date,created_at,study_set_assignment_progress(student_id,mastery_percent,quiz_percent,cards_known,cards_total,updated_at)').eq('teacher_id', user!.id).order('created_at', { ascending: false }).order('id').limit(100);
    if (error) throw error; return data;
  } });
  const open = list.data?.find(a => a.id === openId);
  const roster = useQuery({ queryKey: ['assignment-roster', open?.class_id], enabled: !!open, queryFn: async () => { const { data, error } = await supabase.rpc('get_class_roster', { _class_id: open!.class_id }); if (error) throw error; return data; } });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from('study_set_assignments').delete().eq('id', id); if (error) throw error; }, onSuccess: async () => { setOpenId(null); await qc.invalidateQueries({ queryKey: ['class-study-assignments'] }); toast.success('Assignment removed. Learners keep their own copies.'); }, onError: e => toast.error(e.message) });
  const className = (id: string) => classes.data?.find(c => c.id === id)?.name || 'Class';
  return <section aria-label="Assigned study sets" className="space-y-3">
    <div><h2 className="text-xl font-bold">Assigned study sets</h2><p className="text-sm text-muted-foreground mt-1">Open one of your Study Sets and choose “Assign to class” to add it here.</p></div>
    {list.isLoading ? <Loader2 role="status" aria-label="Loading assignments" className="h-5 w-5 animate-spin mx-auto" /> : list.isError ? <div role="alert" className="home-card p-4 flex items-center gap-3"><p className="text-sm flex-1">Could not load assigned study sets.</p><Button variant="outline" onClick={() => list.refetch()}>Retry</Button></div>
      : !list.data?.length ? <p className="home-card p-5 text-sm text-muted-foreground">Nothing assigned yet.</p>
      : list.data.map(a => { const isOpen = a.id === openId; const sum = isOpen && roster.data ? assignmentSummary(roster.data.map(r => r.student_id), a.study_set_assignment_progress) : null;
        return <article key={a.id} className="home-card p-4 space-y-3">
          <Button variant="ghost" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : a.id)} className="w-full h-auto p-0 justify-between gap-3 text-left whitespace-normal hover:bg-transparent">
            <span className="flex items-center gap-3 min-w-0"><span className="home-icon tone-violet shrink-0"><BookOpen className="h-4 w-4" /></span><span className="min-w-0"><span className="block font-semibold break-words">{a.title}</span><span className="block text-xs font-normal text-muted-foreground mt-1">{className(a.class_id)} · {due(a.due_date)} · {a.study_set_assignment_progress.length} started</span></span></span>
            <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
          </Button>
          {isOpen && (roster.isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : roster.isError ? <p role="alert" className="text-sm">Could not load the class list.</p> : <>
            <p role="status" className="text-sm font-medium">{sum!.started} of {sum!.total} learners started{sum!.started ? ` · average ${sum!.average}% mastered among them` : ''}</p>
            {!roster.data!.length ? <p className="text-sm text-muted-foreground">No learners have joined this class with its code yet.</p> : <ul className="divide-y divide-border">{roster.data!.map(r => { const p = a.study_set_assignment_progress.find(x => x.student_id === r.student_id); return <li key={r.student_id} className="py-3 space-y-2"><div className="flex justify-between gap-3 text-sm"><span className="font-medium break-words min-w-0">{r.full_name}</span><span className="text-muted-foreground shrink-0">{p ? `${p.mastery_percent}%` : 'Not started'}</span></div>{p && <><div className="h-1.5 rounded-full bg-muted overflow-hidden" aria-hidden="true"><div className="h-full bg-primary" style={{ width: `${p.mastery_percent}%` }} /></div><p className="text-xs text-muted-foreground">{p.cards_known} of {p.cards_total} cards known · {p.quiz_percent != null ? `quiz ${p.quiz_percent}%` : 'quiz not taken'} · last studied {new Date(p.updated_at).toLocaleDateString()}</p></>}</li>; })}</ul>}
            <Button variant="ghost" size="sm" disabled={remove.isPending} onClick={() => { if (window.confirm('Remove this assignment and its progress records? Learners keep their own copies.')) remove.mutate(a.id); }} className="gap-2 text-destructive"><Trash2 className="h-4 w-4" />Remove assignment</Button>
          </>)}
        </article>; })}
  </section>;
}
