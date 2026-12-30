import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, Coffee, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dayOfWeek, hm, nextSchoolDay, timetableError, today, validatePeriod, weekDays } from '@/lib/schoolTimetable';

type Setup = { staff: { id: string; name: string }[]; classes: { id: string; name: string; grade: string | null; subject: string | null; room: string | null; teacher_id: string }[] };
type Period = { id: string; label: string; start_time: string; end_time: string; is_break: boolean };
const Spinner = () => <div role="status" aria-label="Loading" className="py-8 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
const Failed = ({ retry }: { retry: () => void }) => <div role="alert" className="home-card p-4 flex items-center gap-3"><p className="text-sm flex-1">Could not load this.</p><Button variant="outline" className="rounded-full" onClick={retry}>Retry</Button></div>;
const fail = (e: Error) => toast.error(timetableError(e.message));
const sections = [['lessons', 'Lessons'], ['periods', 'School day'], ['cover', 'Cover']] as const;

export default function SchoolTimetable({ schoolId }: { schoolId: string }) {
  const [params, setParams] = useSearchParams();
  const section = sections.some(([id]) => id === params.get('section')) ? params.get('section')! : 'lessons';
  const go = (id: string) => setParams(old => { const next = new URLSearchParams(old); next.set('section', id); return next; });
  const periods = useQuery({ queryKey: ['school-periods', schoolId], queryFn: async () => { const { data, error } = await supabase.from('school_periods').select('id,label,start_time,end_time,is_break').eq('school_id', schoolId).order('start_time').limit(60); if (error) throw error; return data as Period[]; } });
  const setup = useQuery({ queryKey: ['school-timetable-setup', schoolId], queryFn: async () => { const { data, error } = await supabase.rpc('school_timetable_setup', { _school_id: schoolId }); if (error) throw error; return data as unknown as Setup; } });
  return <>
    <div><h1 className="text-3xl font-bold">Timetable</h1><p className="text-sm text-muted-foreground mt-2">Set the school day, give each class its lessons, and record cover when a teacher is away. Teachers and learners see their own lessons on Home.</p></div>
    <div role="tablist" aria-label="Timetable sections" className="grid grid-cols-3 gap-1.5 home-card p-1.5">{sections.map(([id, label]) => <Button key={id} role="tab" aria-selected={section === id} variant={section === id ? 'default' : 'ghost'} className={`rounded-full ${section === id ? 'bg-brand-gradient' : ''}`} onClick={() => go(id)}>{label}</Button>)}</div>
    {periods.isLoading || setup.isLoading ? <Spinner /> : periods.isError || setup.isError ? <Failed retry={() => { void periods.refetch(); void setup.refetch(); }} />
      : section === 'periods' ? <Periods schoolId={schoolId} periods={periods.data!} />
      : !periods.data!.some(p => !p.is_break) ? <div className="home-card p-6 space-y-3 text-center"><Clock className="h-8 w-8 mx-auto text-muted-foreground" /><h2 className="font-semibold">Set up the school day first</h2><p className="text-sm text-muted-foreground">Add your lesson periods and breaks, then give each class its lessons.</p><Button className="bg-brand-gradient rounded-full" onClick={() => go('periods')}>Add periods</Button></div>
      : !setup.data!.classes.length ? <p className="home-card p-6 text-sm text-muted-foreground">No classes yet. They appear once teachers who joined with your staff code create classes.</p>
      : section === 'cover' ? <Cover schoolId={schoolId} periods={periods.data!} setup={setup.data!} />
      : <Lessons schoolId={schoolId} periods={periods.data!} setup={setup.data!} />}
  </>;
}

function Periods({ schoolId, periods }: { schoolId: string; periods: Period[] }) {
  const qc = useQueryClient();
  const last = periods[periods.length - 1];
  const fresh = () => ({ label: `Period ${periods.filter(p => !p.is_break).length + 1}`, start: last ? hm(last.end_time) : '08:00', end: '', is_break: false });
  const [form, setForm] = useState(fresh);
  const refresh = () => qc.invalidateQueries({ queryKey: ['school-periods', schoolId] });
  const add = useMutation({ mutationFn: async () => { const issue = validatePeriod(form.label, form.start, form.end, periods); if (issue) throw new Error(issue); const { error } = await supabase.from('school_periods').insert({ school_id: schoolId, label: form.label.trim(), start_time: form.start, end_time: form.end, is_break: form.is_break }); if (error) throw error; }, onSuccess: async () => { await refresh(); toast.success('Period added'); }, onError: fail });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from('school_periods').delete().eq('id', id); if (error) throw error; }, onSuccess: async () => { await refresh(); toast.success('Period removed'); }, onError: fail });
  const [seen, setSeen] = useState(periods.length);
  if (seen !== periods.length) { setSeen(periods.length); setForm(fresh()); }
  return <>
    {!periods.length ? <p className="home-card p-6 text-sm text-muted-foreground">No periods yet. Add each lesson period and break of your school day below.</p> : <ol aria-label="School day" className="home-card divide-y divide-border">{periods.map(p => <li key={p.id} className="flex items-center gap-3 p-4"><span className={`home-icon ${p.is_break ? 'tone-orange' : 'tone-blue'}`}>{p.is_break ? <Coffee className="h-4 w-4" /> : <Clock className="h-4 w-4" />}</span><div className="flex-1 min-w-0"><p className="font-semibold break-words">{p.label}</p><p className="text-xs text-muted-foreground">{hm(p.start_time)} – {hm(p.end_time)}{p.is_break ? ' · Break' : ''}</p></div><Button variant="ghost" size="icon" aria-label={`Remove ${p.label}`} disabled={remove.isPending} onClick={() => { if (window.confirm(`Remove ${p.label}? Any lessons timetabled in it are removed too.`)) remove.mutate(p.id); }}><Trash2 className="h-4 w-4" /></Button></li>)}</ol>}
    <form className="home-card p-4 space-y-3" onSubmit={e => { e.preventDefault(); add.mutate(); }}><h2 className="font-semibold">Add a period</h2>
      <label className="text-sm space-y-2 block">Name<Input aria-label="Period name" maxLength={40} value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} /></label>
      <div className="grid grid-cols-2 gap-3"><label className="text-sm space-y-2">Starts<Input type="time" aria-label="Period starts" value={form.start} onChange={e => setForm(f => ({ ...f, start: e.target.value }))} /></label><label className="text-sm space-y-2">Ends<Input type="time" aria-label="Period ends" value={form.end} onChange={e => setForm(f => ({ ...f, end: e.target.value }))} /></label></div>
      <label className="flex items-center gap-3 text-sm"><Checkbox checked={form.is_break} onCheckedChange={v => setForm(f => ({ ...f, is_break: v === true, label: v === true && /^Period \d+$/.test(f.label) ? 'Break' : f.label }))} />This is a break or assembly, not a lesson</label>
      <Button type="submit" disabled={add.isPending} className="bg-brand-gradient rounded-full w-full h-12 gap-2"><Plus className="h-4 w-4" />{add.isPending ? 'Adding…' : 'Add period'}</Button></form>
  </>;
}

function Lessons({ schoolId, periods, setup }: { schoolId: string; periods: Period[]; setup: Setup }) {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const classId = setup.classes.some(c => c.id === params.get('class')) ? params.get('class')! : setup.classes[0].id;
  const day = Math.min(5, Math.max(1, Number(params.get('day')) || Math.min(5, dayOfWeek(today()))));
  const set = (key: string, value: string) => { setEditing(null); setParams(old => { const next = new URLSearchParams(old); next.set(key, value); return next; }); };
  const klass = setup.classes.find(c => c.id === classId)!;
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: '', teacher_id: '', room: '' });
  const slots = useQuery({ queryKey: ['school-slots', schoolId, classId], queryFn: async () => { const { data, error } = await supabase.from('school_timetable_slots').select('id,period_id,day_of_week,subject,teacher_id,room').eq('class_id', classId).order('id').limit(300); if (error) throw error; return data; } });
  const refresh = () => qc.invalidateQueries({ queryKey: ['school-slots', schoolId] });
  const name = (id: string) => setup.staff.find(s => s.id === id)?.name ?? 'Teacher';
  const open = (periodId: string) => { const s = slots.data?.find(x => x.period_id === periodId && x.day_of_week === day); setForm(s ? { subject: s.subject, teacher_id: s.teacher_id, room: s.room } : { subject: klass.subject ?? '', teacher_id: klass.teacher_id, room: klass.room ?? '' }); setEditing(periodId); };
  const save = useMutation({ mutationFn: async () => { if (!form.subject.trim()) throw new Error('Enter the subject for this lesson.'); const existing = slots.data?.find(x => x.period_id === editing && x.day_of_week === day); const values = { subject: form.subject.trim(), teacher_id: form.teacher_id, room: form.room.trim() }; const { error } = existing ? await supabase.from('school_timetable_slots').update(values).eq('id', existing.id) : await supabase.from('school_timetable_slots').insert({ ...values, school_id: schoolId, class_id: classId, period_id: editing!, day_of_week: day }); if (error) throw error; }, onSuccess: async () => { setEditing(null); await refresh(); toast.success('Lesson saved'); }, onError: fail });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from('school_timetable_slots').delete().eq('id', id); if (error) throw error; }, onSuccess: async () => { setEditing(null); await refresh(); toast.success('Lesson removed'); }, onError: fail });
  return <>
    <Select value={classId} onValueChange={v => set('class', v)}><SelectTrigger aria-label="Class" className="h-12"><SelectValue /></SelectTrigger><SelectContent>{setup.classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}{c.grade ? ` · ${c.grade}` : ''}</SelectItem>)}</SelectContent></Select>
    <div role="tablist" aria-label="Day" className="grid grid-cols-5 gap-1.5">{weekDays.map((d, i) => <Button key={d} role="tab" aria-selected={day === i + 1} aria-label={d} variant={day === i + 1 ? 'default' : 'outline'} className={`rounded-full px-0 ${day === i + 1 ? 'bg-brand-gradient' : 'bg-card'}`} onClick={() => set('day', String(i + 1))}>{d.slice(0, 3)}</Button>)}</div>
    {slots.isLoading ? <Spinner /> : slots.isError ? <Failed retry={() => slots.refetch()} /> : <ol aria-label={`${klass.name} on ${weekDays[day - 1]}`} className="space-y-2">{periods.map(p => { const s = slots.data!.find(x => x.period_id === p.id && x.day_of_week === day); const time = `${hm(p.start_time)} – ${hm(p.end_time)}`;
      if (p.is_break) return <li key={p.id} className="flex items-center gap-3 px-4 py-2 text-xs text-muted-foreground"><Coffee className="h-4 w-4" />{p.label} · {time}</li>;
      return <li key={p.id} className="home-card p-4 space-y-3"><div className="flex items-center gap-3"><div className="w-16 shrink-0 text-xs text-muted-foreground"><span className="block font-semibold text-foreground">{p.label}</span>{time}</div><div className="flex-1 min-w-0">{s ? <><p className="font-semibold break-words">{s.subject}</p><p className="text-xs text-muted-foreground break-words">{name(s.teacher_id)}{s.room ? ` · Room ${s.room}` : ''}</p></> : <p className="text-sm text-muted-foreground">Free</p>}</div>{editing !== p.id && <Button variant="outline" size="sm" className="rounded-full gap-1.5" aria-label={`${s ? 'Edit' : 'Add'} lesson in ${p.label}`} onClick={() => open(p.id)}>{s ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}{s ? 'Edit' : 'Add'}</Button>}</div>
        {editing === p.id && <form className="space-y-3 border-t border-border pt-3" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
          <label className="text-sm space-y-2 block">Subject<Input aria-label="Subject" maxLength={80} value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} /></label>
          <label className="text-sm space-y-2 block">Teacher<Select value={form.teacher_id} onValueChange={v => setForm(f => ({ ...f, teacher_id: v }))}><SelectTrigger aria-label="Teacher"><SelectValue /></SelectTrigger><SelectContent>{setup.staff.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></label>
          <label className="text-sm space-y-2 block">Room (optional)<Input aria-label="Room" maxLength={40} placeholder="e.g. Lab 2" value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} /></label>
          <div className="flex flex-wrap gap-2"><Button type="submit" disabled={save.isPending} className="bg-brand-gradient rounded-full flex-1">{save.isPending ? 'Saving…' : 'Save lesson'}</Button><Button type="button" variant="outline" className="rounded-full" onClick={() => setEditing(null)}>Cancel</Button>{s && <Button type="button" variant="ghost" size="icon" aria-label="Remove lesson" disabled={remove.isPending} onClick={() => remove.mutate(s.id)}><Trash2 className="h-4 w-4" /></Button>}</div></form>}
      </li>; })}</ol>}
  </>;
}

function Cover({ schoolId, periods, setup }: { schoolId: string; periods: Period[]; setup: Setup }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [date, setDate] = useState(() => nextSchoolDay(today()));
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ kind: 'cover', teacher_id: '', room: '', note: '' });
  const dow = date ? dayOfWeek(date) : 0;
  const school = dow >= 1 && dow <= 5;
  const slots = useQuery({ queryKey: ['school-slots', schoolId, 'day', dow], enabled: school, queryFn: async () => { const { data, error } = await supabase.from('school_timetable_slots').select('id,class_id,period_id,subject,teacher_id,room').eq('school_id', schoolId).eq('day_of_week', dow).order('id').limit(1000); if (error) throw error; return data; } });
  const changes = useQuery({ queryKey: ['school-cover', schoolId, date], enabled: school, queryFn: async () => { const { data, error } = await supabase.from('school_substitutions').select('id,slot_id,substitute_teacher_id,room,cancelled,note').eq('school_id', schoolId).eq('lesson_date', date).order('id').limit(1000); if (error) throw error; return data; } });
  const refresh = () => qc.invalidateQueries({ queryKey: ['school-cover', schoolId] });
  const name = (id: string | null) => setup.staff.find(s => s.id === id)?.name ?? 'Teacher';
  const save = useMutation({ mutationFn: async () => { if (form.kind === 'cover' && !form.teacher_id) throw new Error('Choose the teacher who will cover this lesson.'); if (form.kind === 'room' && !form.room.trim()) throw new Error('Enter the room for this lesson.'); const { error } = await supabase.from('school_substitutions').insert({ school_id: schoolId, slot_id: editing!, lesson_date: date, created_by: user!.id, cancelled: form.kind === 'cancel', substitute_teacher_id: form.kind === 'cover' ? form.teacher_id : null, room: form.kind === 'cancel' ? '' : form.room.trim(), note: form.note.trim() }); if (error) throw error; }, onSuccess: async () => { setEditing(null); await refresh(); toast.success('Change saved. The teachers and learners affected were notified.'); }, onError: fail });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from('school_substitutions').delete().eq('id', id); if (error) throw error; }, onSuccess: async () => { await refresh(); toast.success('Change removed'); }, onError: fail });
  const order = new Map(periods.map((p, i) => [p.id, i]));
  const list = (slots.data ?? []).filter(s => filter === 'all' || s.class_id === filter).sort((a, b) => (order.get(a.period_id) ?? 0) - (order.get(b.period_id) ?? 0));
  return <>
    <div className="grid grid-cols-2 gap-3"><label className="text-sm space-y-2">Date<Input type="date" aria-label="Cover date" value={date} onChange={e => { setEditing(null); setDate(e.target.value); }} /></label><label className="text-sm space-y-2">Class<Select value={filter} onValueChange={setFilter}><SelectTrigger aria-label="Filter by class"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All classes</SelectItem>{setup.classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></label></div>
    {!school ? <p className="home-card p-6 text-sm text-muted-foreground">Choose a school day, Monday to Friday.</p> : slots.isLoading || changes.isLoading ? <Spinner /> : slots.isError || changes.isError ? <Failed retry={() => { void slots.refetch(); void changes.refetch(); }} /> : !list.length ? <p className="home-card p-6 text-sm text-muted-foreground">No lessons are timetabled on {weekDays[dow - 1]}{filter === 'all' ? '' : ' for this class'}.</p>
      : <ol aria-label="Lessons on this date" className="space-y-2">{list.map(s => { const p = periods.find(x => x.id === s.period_id); const c = setup.classes.find(x => x.id === s.class_id); const change = changes.data!.find(x => x.slot_id === s.id); const title = `${s.subject} · ${c?.name ?? 'Class'}`;
        return <li key={s.id} className="home-card p-4 space-y-3"><div className="flex items-start gap-3"><div className="w-16 shrink-0 text-xs text-muted-foreground"><span className="block font-semibold text-foreground">{p?.label}</span>{p ? hm(p.start_time) : ''}</div><div className="flex-1 min-w-0 space-y-1"><p className="font-semibold break-words">{title}</p><p className="text-xs text-muted-foreground break-words">{name(s.teacher_id)}{s.room ? ` · Room ${s.room}` : ''}</p>{change && <><Badge variant={change.cancelled ? 'destructive' : 'secondary'} className="whitespace-normal">{change.cancelled ? 'Cancelled' : [change.substitute_teacher_id ? `Cover: ${name(change.substitute_teacher_id)}` : null, change.room ? `Room ${change.room}` : null].filter(Boolean).join(' · ')}</Badge>{change.note && <p className="text-xs break-words">{change.note}</p>}</>}</div>
          {change ? <Button variant="ghost" size="icon" aria-label={`Remove change for ${title}`} disabled={remove.isPending} onClick={() => remove.mutate(change.id)}><Trash2 className="h-4 w-4" /></Button> : editing !== s.id && <Button variant="outline" size="sm" className="rounded-full" aria-label={`Change ${title}`} onClick={() => { setForm({ kind: 'cover', teacher_id: '', room: '', note: '' }); setEditing(s.id); }}>Change</Button>}</div>
          {editing === s.id && !change && <form className="space-y-3 border-t border-border pt-3" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
            <label className="text-sm space-y-2 block">What changes?<Select value={form.kind} onValueChange={v => setForm(f => ({ ...f, kind: v }))}><SelectTrigger aria-label="What changes"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="cover">Another teacher covers</SelectItem><SelectItem value="room">Different room only</SelectItem><SelectItem value="cancel">Lesson cancelled</SelectItem></SelectContent></Select></label>
            {form.kind === 'cover' && <label className="text-sm space-y-2 block">Cover teacher<Select value={form.teacher_id} onValueChange={v => setForm(f => ({ ...f, teacher_id: v }))}><SelectTrigger aria-label="Cover teacher"><SelectValue placeholder="Choose a teacher" /></SelectTrigger><SelectContent>{setup.staff.filter(t => t.id !== s.teacher_id).map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></label>}
            {form.kind !== 'cancel' && <label className="text-sm space-y-2 block">{form.kind === 'room' ? 'Room' : 'Different room (optional)'}<Input aria-label="Cover room" maxLength={40} value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} /></label>}
            <label className="text-sm space-y-2 block">Note (optional)<Input aria-label="Cover note" maxLength={300} placeholder="e.g. Bring your exercise books" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} /></label>
            <div className="flex gap-2"><Button type="submit" disabled={save.isPending} className="bg-brand-gradient rounded-full flex-1">{save.isPending ? 'Saving…' : 'Save change'}</Button><Button type="button" variant="outline" className="rounded-full" onClick={() => setEditing(null)}>Cancel</Button></div></form>}
        </li>; })}</ol>}
  </>;
}
