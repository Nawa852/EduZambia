import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Building2, Check, ChevronRight, FolderOpen, GraduationCap, Loader2, Plus, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { createNote, listNotes, updateNote, type WorkspaceNote } from '@/lib/notesWorkspace';
import { documentKind } from '@/lib/teacherWorkspace';
import { restoreTimetable } from '@/lib/teacherTimetable';
import { SETUP_TAG, classLabel, curriculumGrade, daysText, daysUntil, emptySetup, parseSetup, serializeSetup, startSteps, teachingGrades, upsertClass, validateTerm, type TeachingSetup } from '@/lib/teachingSetup';

const todayIso = () => new Date().toLocaleDateString('en-CA');
const long = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

export default function TeacherStartHere({ notes, onTool, onOpen }: { notes: WorkspaceNote[]; onTool: (tool: string) => void; onOpen: (note: WorkspaceNote) => void }) {
  const { user } = useAuth();
  const data = useQuery({ queryKey: ['teacher-start', user?.id], enabled: !!user, queryFn: async () => { const all = await listNotes(); const note = all.find(n => n.tags.includes(SETUP_TAG)); const timetable = all.find(n => n.tags.includes('teacher-timetable')); let periods = 0; try { periods = timetable ? restoreTimetable(timetable.content).length : 0; } catch { periods = 0; } return { id: note?.id, setup: note ? parseSetup(note.content) : emptySetup, periods }; } });
  const { refetch } = data;
  useEffect(() => { void refetch(); }, [notes, refetch]);
  const [setup, setSetup] = useState<TeachingSetup>(emptySetup), [noteId, setNoteId] = useState<string>();
  useEffect(() => { if (data.data) { setSetup(data.data.setup); setNoteId(data.data.id); } }, [data.data]);
  const [dialog, setDialog] = useState<'classes' | 'term' | null>(null), [saving, setSaving] = useState(false);
  const persist = async (next: TeachingSetup, message?: string) => {
    setSaving(true);
    try { const patch = { title: 'My classes and term', content: serializeSetup(next), tags: [SETUP_TAG], icon: '🏫' }; if (noteId) await updateNote(noteId, patch); else setNoteId((await createNote(patch)).id); setSetup(next); if (message) toast.success(message); return true; }
    catch (e) { toast.error(e instanceof Error ? e.message : 'Could not save'); return false; } finally { setSaving(false); }
  };
  const plans = notes.filter(n => documentKind(n) === 'lesson-plan' && n.tags.includes('lesson-plan'));
  const steps = startSteps({ classes: setup.classes.length, lessonPlans: plans.length, periods: data.data?.periods ?? 0, schemes: notes.filter(n => n.tags.includes('scheme')).length, openedPlanToPrint: setup.openedPlanToPrint });
  const done = steps.filter(s => s.done).length; const nextStep = steps.find(s => !s.done)?.id;
  const show = (id: string) => {
    if (id === 'classes') setDialog('classes');
    else if (id === 'print') { if (!plans.length) { toast.info('Make a lesson plan first, then open it and use Print or Word.'); onTool('lesson-plan'); } else { void persist({ ...setup, openedPlanToPrint: true }); toast.info('Use the Print or Word button inside the plan.'); onOpen(plans[0]); } }
    else onTool(id);
  };
  const opensIn = daysUntil(setup.opens, todayIso());
  const latest = notes.filter(n => !n.tags.includes(SETUP_TAG)).slice(0, 3);
  if (data.isLoading) return <div role="status" aria-label="Loading your start list" className="py-6 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  if (data.isError) return <div role="alert" className="home-card p-4 flex items-center gap-3"><p className="text-sm flex-1">Could not load your classes and term.</p><Button variant="outline" onClick={() => refetch()}>Retry</Button></div>;
  return <div className="space-y-4">
    {setup.hideChecklist ? (done < steps.length && <Button variant="link" className="px-0 h-auto" onClick={() => persist({ ...setup, hideChecklist: false })}>Show the start list ({done} of {steps.length} done)</Button>)
      : <section aria-label="Start here" className="home-card p-5 space-y-4">
        <div className="flex items-baseline justify-between gap-3"><h2 className="text-xl font-bold">Start here</h2><p className="text-sm font-semibold text-primary">{done} of {steps.length} done</p></div>
        <Button variant="link" className="px-0 h-auto" disabled={saving} onClick={() => persist({ ...setup, hideChecklist: true })}>Hide this list</Button>
        <div className="h-2 rounded-full bg-muted overflow-hidden" role="progressbar" aria-label="Start list progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done}><div className="h-full bg-primary transition-all" style={{ width: `${done / steps.length * 100}%` }} /></div>
        <ol className="space-y-2">{steps.map((s, i) => <li key={s.id} className={`flex items-center gap-3 rounded-2xl p-2 ${s.id === nextStep ? 'bg-secondary' : ''}`}>
          <span aria-hidden="true" className={`grid place-items-center h-9 w-9 shrink-0 rounded-full border-2 text-sm font-bold ${s.done ? 'bg-primary border-primary text-primary-foreground' : 'border-border'}`}>{s.done ? <Check className="h-4 w-4" /> : i + 1}</span>
          <span className={`flex-1 min-w-0 ${s.done ? 'text-muted-foreground line-through' : 'font-medium'}`}>{s.label}{s.done && <span className="sr-only"> (done)</span>}</span>
          <Button size="sm" variant={s.id === nextStep ? 'default' : 'outline'} className="rounded-full shrink-0" aria-label={`Show me: ${s.label}`} onClick={() => show(s.id)}>{s.done ? 'Open' : 'Show me'}</Button>
        </li>)}</ol>
      </section>}

    <section aria-label="Term dates" className="home-card p-5 space-y-4">
      {setup.opens && opensIn != null ? <div className="flex items-center gap-4"><div aria-hidden="true" className="w-24 shrink-0 rounded-2xl border-2 border-primary overflow-hidden text-center"><p className="bg-primary text-primary-foreground text-sm font-semibold py-1">{new Date(`${setup.opens}T00:00:00`).toLocaleDateString(undefined, { month: 'long' })}</p><p className="text-4xl font-bold py-2">{Number(setup.opens.slice(8))}</p></div><div className="min-w-0"><p className="text-sm text-muted-foreground">{opensIn >= 0 ? 'School opens' : 'School opened'}</p><p className="text-xl font-bold">{long(setup.opens)}</p><p className="text-sm font-semibold text-primary mt-1">{daysText(opensIn)}</p></div></div>
        : <div><h2 className="text-lg font-bold">Your term dates</h2><p className="text-sm text-muted-foreground mt-1">Add the day school opens and the day the term closes to see a countdown here.</p></div>}
      {setup.closes && <p className="flex justify-between gap-3 border-t border-border pt-4"><span className="text-muted-foreground">{setup.termName || 'Term'} closes</span><span className="font-bold">{new Date(`${setup.closes}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' })}</span></p>}
      <div className="grid gap-2 sm:grid-cols-2"><Button variant="outline" className="rounded-full h-12" onClick={() => setDialog('term')}>{setup.opens || setup.closes ? 'Change term dates' : 'Set term dates'}</Button>{!(data.data?.periods) && <Button variant="outline" className="rounded-full h-12" onClick={() => onTool('timetable')}>Add my timetable early</Button>}</div>
    </section>

    <section aria-label="My latest work" className="home-card p-5 space-y-3">
      <h2 className="text-lg font-bold flex items-center gap-3"><span className="home-icon tone-violet"><FolderOpen className="h-4 w-4" /></span>My latest work</h2>
      {!latest.length ? <p className="text-sm text-muted-foreground">Nothing here yet. What you make is kept here.</p> : latest.map(n => <Button key={n.id} variant="ghost" className="w-full h-auto py-3 px-0 justify-between gap-3 whitespace-normal text-left border-b border-border rounded-none" onClick={() => onOpen(n)}><span className="min-w-0"><span className="block font-medium break-words">{n.title || 'Untitled'}</span><span className="block text-xs font-normal text-muted-foreground mt-1">{new Date(n.updated_at).toLocaleDateString()}</span></span><ChevronRight className="h-4 w-4 shrink-0" /></Button>)}
      <Button variant="outline" className="w-full rounded-full h-12" onClick={() => onTool('source-first')}>Create something</Button>
    </section>

    <Dialog open={dialog === 'classes'} onOpenChange={v => !v && setDialog(null)}><DialogContent className="max-w-lg max-h-[92dvh] overflow-y-auto"><DialogHeader><DialogTitle>The classes and subjects you teach</DialogTitle><DialogDescription>Add each class you teach and its subjects. They are saved privately to your account and you can change them any time.</DialogDescription></DialogHeader><ClassesForm setup={setup} saving={saving} onSave={persist} onDone={() => setDialog(null)} /></DialogContent></Dialog>
    <Dialog open={dialog === 'term'} onOpenChange={v => !v && setDialog(null)}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Term dates</DialogTitle><DialogDescription>Enter the dates your school has announced. Synapse does not fill these in for you.</DialogDescription></DialogHeader><TermForm key={`${setup.opens}${setup.closes}${setup.termName}`} setup={setup} saving={saving} onSave={async next => { if (await persist(next, 'Term dates saved')) setDialog(null); }} /></DialogContent></Dialog>
  </div>;
}

function TermForm({ setup, saving, onSave }: { setup: TeachingSetup; saving: boolean; onSave: (next: TeachingSetup) => void }) {
  const [termName, setTermName] = useState(setup.termName), [opens, setOpens] = useState(setup.opens), [closes, setCloses] = useState(setup.closes);
  return <form className="space-y-4" onSubmit={e => { e.preventDefault(); const issue = validateTerm(opens, closes); if (issue) { toast.error(issue); return; } onSave({ ...setup, termName: termName.trim(), opens, closes }); }}>
    <label className="block text-sm space-y-2">Term name<Input aria-label="Term name" placeholder="Term 1" maxLength={60} value={termName} onChange={e => setTermName(e.target.value)} /></label>
    <label className="block text-sm space-y-2">School opens<Input type="date" aria-label="School opens" value={opens} onChange={e => setOpens(e.target.value)} /></label>
    <label className="block text-sm space-y-2">Term closes<Input type="date" aria-label="Term closes" min={opens} value={closes} onChange={e => setCloses(e.target.value)} /></label>
    <Button type="submit" disabled={saving} className="w-full bg-brand-gradient rounded-full h-12">{saving ? 'Saving…' : 'Save term dates'}</Button>
  </form>;
}

function ClassesForm({ setup, saving, onSave, onDone }: { setup: TeachingSetup; saving: boolean; onSave: (next: TeachingSetup, message?: string) => Promise<boolean>; onDone: () => void }) {
  const [grade, setGrade] = useState(''), [stream, setStream] = useState(''), [classTeacher, setClassTeacher] = useState(false), [subjects, setSubjects] = useState<string[]>([]), [extra, setExtra] = useState(''), [dept, setDept] = useState('');
  const pick = (g: string) => { setGrade(g); setStream(''); setClassTeacher(false); setSubjects([]); setExtra(''); };
  const edit = (label: string) => { const c = setup.classes.find(x => classLabel(x) === label); if (c) { setGrade(c.grade); setStream(c.stream); setClassTeacher(c.classTeacher); setSubjects(c.subjects); } };
  const catalogue = useQuery({ queryKey: ['teaching-subjects', grade], enabled: !!grade, queryFn: async () => { const { data, error } = await supabase.from('curriculum_subjects').select('name').eq('grade', curriculumGrade(grade)).eq('verification_status', 'syllabus_verified').order('name').limit(200); if (error) throw error; return [...new Set(data.map(r => r.name))]; } });
  const options = [...new Set([...(catalogue.data ?? []), ...subjects])].sort();
  const toggle = (s: string) => setSubjects(v => v.includes(s) ? v.filter(x => x !== s) : [...v, s]);
  const addExtra = () => { const s = extra.trim(); if (s && !subjects.includes(s)) setSubjects(v => [...v, s]); setExtra(''); };
  const saveClass = async () => { try { const classes = upsertClass(setup.classes, { grade, stream, classTeacher, subjects }); if (await onSave({ ...setup, classes }, `${classLabel({ grade, stream })} saved`)) pick(''); } catch (e) { toast.error(e instanceof Error ? e.message : 'Could not save this class'); } };
  return <div className="space-y-5">
    {!!setup.classes.length && <section aria-label="Saved classes" className="space-y-2"><h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Your classes</h3>{setup.classes.map(c => <div key={classLabel(c)} className="home-card p-3 flex items-center gap-2"><Button variant="ghost" className="flex-1 h-auto p-0 justify-start text-left whitespace-normal hover:bg-transparent" onClick={() => edit(classLabel(c))}><span className="min-w-0"><span className="block font-semibold">{classLabel(c)}{c.classTeacher ? ' · class teacher' : ''}</span><span className="block text-xs font-normal text-muted-foreground mt-1 break-words">{c.subjects.join(', ') || 'No subjects'}</span></span></Button><Button variant="ghost" size="icon" disabled={saving} aria-label={`Remove ${classLabel(c)}`} onClick={() => onSave({ ...setup, classes: setup.classes.filter(x => x !== c) }, `${classLabel(c)} removed`)}><X className="h-4 w-4" /></Button></div>)}</section>}
    <section className="space-y-2"><h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{setup.classes.length ? 'Add another class' : 'Choose a class'}</h3><div role="group" aria-label="Class level" className="flex flex-wrap gap-2">{teachingGrades.map(g => <Button key={g} size="sm" variant={grade === g ? 'default' : 'outline'} aria-pressed={grade === g} className="rounded-full" onClick={() => pick(g)}>{g}</Button>)}</div></section>
    {grade && <section aria-label={`What you teach in ${grade}`} className="home-card p-4 space-y-4">
      <h3 className="font-semibold">What you teach in {grade}</h3>
      <label className="block text-sm space-y-2">Stream (optional)<Input aria-label="Stream" placeholder="e.g. A, B, Blue" maxLength={40} value={stream} onChange={e => setStream(e.target.value)} /></label>
      <label className="flex items-start gap-3 rounded-2xl border border-border p-3 cursor-pointer"><Checkbox checked={classTeacher} onCheckedChange={v => setClassTeacher(v === true)} aria-label="I am the class teacher" className="mt-1" /><span><span className="font-medium flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" />I am the class teacher</span><span className="block text-xs text-muted-foreground mt-1">You look after the whole class, every subject.</span></span></label>
      <div className="space-y-2"><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2"><BookOpen className="h-4 w-4" />Subjects you teach this class</p>
        {catalogue.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : catalogue.isError ? <p role="alert" className="text-sm">Could not load the subject list. You can still type your subjects below.</p> : !options.length && <p className="text-sm text-muted-foreground">Synapse has no checked subject list for {grade} yet. Type your subjects below.</p>}
        <div className="flex flex-wrap gap-2">{options.map(s => <Button key={s} size="sm" variant={subjects.includes(s) ? 'default' : 'outline'} aria-pressed={subjects.includes(s)} className="rounded-full h-auto min-h-9 whitespace-normal text-left gap-1" onClick={() => toggle(s)}>{subjects.includes(s) ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Plus className="h-3.5 w-3.5 shrink-0" />}{s}</Button>)}</div>
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); addExtra(); }}><Input aria-label="Add another subject" placeholder="Add another subject" maxLength={80} value={extra} onChange={e => setExtra(e.target.value)} /><Button type="submit" variant="outline" disabled={!extra.trim()}>Add</Button></form></div>
      <Button disabled={saving} onClick={saveClass} className="gap-2 rounded-full"><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save this class'}</Button>
    </section>}
    <section aria-label="Departments" className="home-card p-4 space-y-3"><h3 className="font-medium flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" />I head a department</h3>{setup.departments.map(d => <p key={d} className="flex items-center justify-between gap-2 text-sm">{d}<Button variant="ghost" size="icon" disabled={saving} aria-label={`Remove ${d} department`} onClick={() => onSave({ ...setup, departments: setup.departments.filter(x => x !== d) })}><X className="h-4 w-4" /></Button></p>)}<form className="flex gap-2" onSubmit={async e => { e.preventDefault(); const d = dept.trim(); if (!d || setup.departments.includes(d)) return; if (await onSave({ ...setup, departments: [...setup.departments, d] }, 'Department added')) setDept(''); }}><Input aria-label="Department name" placeholder="e.g. Natural Sciences" maxLength={80} value={dept} onChange={e => setDept(e.target.value)} /><Button type="submit" variant="outline" disabled={saving || !dept.trim()} className="gap-1"><Plus className="h-4 w-4" />Add</Button></form></section>
    <Button className="w-full bg-brand-gradient rounded-full h-12" onClick={onDone}>{setup.classes.length ? 'Done' : 'Not now'}</Button>
  </div>;
}
