import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, ClipboardCheck, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { attendanceRate, validateSchoolEvent } from '@/lib/classRegister';

const iso = (d: Date) => d.toLocaleDateString('en-CA');
const pretty = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const Spinner = () => <div role="status" aria-label="Loading" className="py-8 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
const Failed = ({ retry }: { retry: () => void }) => <div role="alert" className="home-card p-4 flex items-center gap-3"><p className="text-sm flex-1">Could not load this.</p><Button variant="outline" className="rounded-full" onClick={retry}>Retry</Button></div>;

export function SchoolAttendance({ schoolId }: { schoolId: string }) {
  const now = new Date(); const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 6);
  const [from, setFrom] = useState(iso(weekAgo)), [to, setTo] = useState(iso(now));
  const valid = !!from && !!to && to >= from;
  const report = useQuery({ queryKey: ['school-attendance', schoolId, from, to], enabled: valid, queryFn: async () => { const { data, error } = await supabase.rpc('school_attendance_report', { _school_id: schoolId, _from: from, _to: to }); if (error) throw error; return data; } });
  const total = (report.data ?? []).reduce((t, c) => ({ present: t.present + c.present, late: t.late + c.late, absent: t.absent + c.absent, excused: t.excused + c.excused }), { present: 0, late: 0, absent: 0, excused: 0 });
  const overall = attendanceRate(total.present, total.late, total.absent, total.excused);
  return <>
    <div><h1 className="text-3xl font-bold">Attendance</h1><p className="text-sm text-muted-foreground mt-2">Totals from the registers your teachers saved. Days nobody marked are left out, not counted as absent.</p></div>
    <div className="grid grid-cols-2 gap-3"><label className="text-sm space-y-2">From<Input type="date" aria-label="From date" max={to} value={from} onChange={e => setFrom(e.target.value)} /></label><label className="text-sm space-y-2">To<Input type="date" aria-label="To date" min={from} max={iso(now)} value={to} onChange={e => setTo(e.target.value)} /></label></div>
    {!valid ? <p role="alert" className="text-sm">Choose a start date on or before the end date.</p> : report.isLoading ? <Spinner /> : report.isError ? <Failed retry={() => report.refetch()} /> : !report.data?.length ? <p className="home-card p-6 text-sm text-muted-foreground">No classes yet. They appear once teachers who joined with your staff code create classes.</p> : <>
      <section aria-label="School attendance summary" className="home-card p-5 space-y-3"><div className="flex items-center gap-3"><span className="home-icon tone-green"><ClipboardCheck className="h-4 w-4" /></span><h2 className="font-semibold">Whole school</h2></div><p className="text-4xl font-bold">{overall == null ? '—' : `${overall}%`}</p><p className="text-xs text-muted-foreground">{overall == null ? 'No register was marked in these dates.' : `${total.present} present · ${total.late} late · ${total.absent} absent · ${total.excused} excused`}</p></section>
      {report.data.map(c => { const rate = attendanceRate(c.present, c.late, c.absent, c.excused); return <article key={c.class_id} className="home-card p-4 space-y-3"><div className="flex items-center justify-between gap-3"><div className="min-w-0"><h2 className="font-semibold break-words">{c.class_name}</h2><p className="text-xs text-muted-foreground mt-1">{c.teacher_name} · {c.learners} on the register</p></div><Badge variant="secondary">{rate == null ? 'Not marked' : `${rate}%`}</Badge></div>{rate != null && <><div className="h-1.5 rounded-full bg-muted overflow-hidden" aria-hidden="true"><div className="h-full bg-primary" style={{ width: `${rate}%` }} /></div><p className="text-xs text-muted-foreground">{c.present} present · {c.late} late · {c.absent} absent · {c.excused} excused</p></>}</article>; })}
    </>}
  </>;
}

const kinds = ['Test', 'Examination', 'Marking', 'Meeting', 'Event', 'Holiday'];
export function SchoolCalendar({ schoolId, schoolName }: { schoolId: string; schoolName: string }) {
  const { user } = useAuth(); const qc = useQueryClient(); const today = iso(new Date());
  const empty = { title: '', event_date: '', end_date: '', event_type: 'Event', venue: '', description: '' };
  const [form, setForm] = useState(empty), [adding, setAdding] = useState(false), [past, setPast] = useState(false);
  const events = useQuery({ queryKey: ['school-calendar', schoolId, past], queryFn: async () => { let q = supabase.from('school_events').select('id,title,description,event_date,end_date,event_type,venue,created_by').eq('school_id', schoolId); q = past ? q.lt('event_date', today).order('event_date', { ascending: false }) : q.gte('event_date', today).order('event_date'); const { data, error } = await q.order('id').limit(100); if (error) throw error; return data; } });
  const refresh = () => qc.invalidateQueries({ queryKey: ['school-calendar'] });
  const add = useMutation({ mutationFn: async () => { const issue = validateSchoolEvent(form.title, form.event_date, form.end_date); if (issue) throw new Error(issue); const { error } = await supabase.from('school_events').insert({ school_id: schoolId, school_name: schoolName, created_by: user!.id, title: form.title.trim(), event_date: form.event_date, end_date: form.end_date || null, event_type: form.event_type, venue: form.venue.trim() || null, description: form.description.trim() || null }); if (error) throw error; }, onSuccess: async () => { setForm(empty); setAdding(false); await refresh(); toast.success('Added to the school calendar'); }, onError: e => toast.error(e.message) });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from('school_events').delete().eq('id', id); if (error) throw error; }, onSuccess: async () => { await refresh(); toast.success('Removed from the calendar'); }, onError: e => toast.error(e.message) });
  return <>
    <div><h1 className="text-3xl font-bold">Calendar</h1><p className="text-sm text-muted-foreground mt-2">Tests, examinations, marking, meetings and events for {schoolName}.</p></div>
    {adding ? <form className="home-card p-4 space-y-3" onSubmit={e => { e.preventDefault(); add.mutate(); }}><h2 className="font-semibold">New calendar entry</h2>
      <Input aria-label="Event title" placeholder="Title, e.g. Grade 9 mock examinations" maxLength={200} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
      <div className="grid grid-cols-2 gap-3"><label className="text-sm space-y-2">Starts<Input type="date" aria-label="Start date" value={form.event_date} onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))} /></label><label className="text-sm space-y-2">Ends (optional)<Input type="date" aria-label="End date" min={form.event_date} value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} /></label></div>
      <Select value={form.event_type} onValueChange={event_type => setForm(f => ({ ...f, event_type }))}><SelectTrigger aria-label="Event type"><SelectValue /></SelectTrigger><SelectContent>{kinds.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent></Select>
      <Input aria-label="Venue" placeholder="Venue (optional)" maxLength={200} value={form.venue} onChange={e => setForm(f => ({ ...f, venue: e.target.value }))} />
      <Textarea aria-label="Event details" placeholder="Details (optional)" maxLength={2000} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
      <div className="flex gap-2"><Button type="submit" disabled={add.isPending} className="bg-brand-gradient rounded-full">{add.isPending ? 'Saving…' : 'Save entry'}</Button><Button type="button" variant="outline" className="rounded-full" onClick={() => setAdding(false)}>Cancel</Button></div></form>
      : <Button className="bg-brand-gradient rounded-full w-full h-12" onClick={() => setAdding(true)}>Add to calendar</Button>}
    <div role="group" aria-label="Calendar range" className="flex gap-2"><Button variant={past ? 'outline' : 'default'} aria-pressed={!past} className="rounded-full" onClick={() => setPast(false)}>Upcoming</Button><Button variant={past ? 'default' : 'outline'} aria-pressed={past} className="rounded-full" onClick={() => setPast(true)}>Past</Button></div>
    {events.isLoading ? <Spinner /> : events.isError ? <Failed retry={() => events.refetch()} /> : !events.data?.length ? <p className="home-card p-6 text-sm text-muted-foreground">{past ? 'No past entries.' : 'Nothing scheduled yet.'}</p>
      : events.data.map(ev => <article key={ev.id} className="home-card p-4 flex gap-3"><span className="home-icon tone-orange shrink-0"><CalendarDays className="h-4 w-4" /></span><div className="flex-1 min-w-0 space-y-1"><h2 className="font-semibold break-words">{ev.title}</h2><p className="text-xs text-muted-foreground">{pretty(ev.event_date)}{ev.end_date && ev.end_date !== ev.event_date ? ` – ${pretty(ev.end_date)}` : ''}{ev.venue ? ` · ${ev.venue}` : ''}</p>{ev.description && <p className="text-sm break-words">{ev.description}</p>}<Badge variant="secondary">{ev.event_type}</Badge></div>{ev.created_by === user?.id && <Button variant="ghost" size="icon" aria-label={`Remove ${ev.title}`} disabled={remove.isPending} onClick={() => { if (window.confirm(`Remove “${ev.title}” from the calendar?`)) remove.mutate(ev.id); }}><Trash2 className="h-4 w-4" /></Button>}</article>)}
  </>;
}
