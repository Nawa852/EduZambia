import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { addDays, changeLabel, dayOfWeek, hm, nextSchoolDay, today, weekDays, weekStart } from '@/lib/schoolTimetable';

/** The signed-in teacher's or learner's lessons from the school timetable, one week at a time, with substitutions applied. */
export default function MyTimetable({ teacher = false, quiet = false }: { teacher?: boolean; quiet?: boolean }) {
  const { user } = useAuth();
  const [day, setDay] = useState(() => nextSchoolDay(today()));
  const [moved, setMoved] = useState(false);
  const week = weekStart(day);
  const lessons = useQuery({ queryKey: ['my-school-timetable', user?.id, week], enabled: !!user, queryFn: async () => { const { data, error } = await supabase.rpc('my_school_timetable', { _week_start: week }); if (error) throw error; return data; } });
  const shift = (weeks: number) => { setMoved(true); setDay(addDays(week, weeks * 7)); };
  if (quiet && !moved && (lessons.isLoading || lessons.isError || !lessons.data?.length)) return null;
  const rows = (lessons.data ?? []).filter(l => l.lesson_date === day);
  const range = `${new Date(`${week}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} – ${new Date(`${addDays(week, 4)}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`;
  return <section aria-label="School timetable" className="home-card p-4 sm:p-5 space-y-4">
    <div className="flex items-center gap-3"><span className="home-icon tone-blue"><CalendarDays className="h-4 w-4" /></span><div className="flex-1 min-w-0"><h2 className="font-semibold">School timetable</h2><p className="text-xs text-muted-foreground">{range}</p></div><Button variant="ghost" size="icon" aria-label="Previous week" onClick={() => shift(-1)}><ChevronLeft className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label="Next week" onClick={() => shift(1)}><ChevronRight className="h-4 w-4" /></Button></div>
    <div role="tablist" aria-label="Day" className="grid grid-cols-5 gap-1.5">{weekDays.map((name, i) => { const date = addDays(week, i); const on = date === day; const count = (lessons.data ?? []).filter(l => l.lesson_date === date).length; return <Button key={name} role="tab" aria-selected={on} aria-label={name} variant={on ? 'default' : 'outline'} className={`h-auto py-2 flex-col gap-0.5 rounded-2xl ${on ? 'bg-brand-gradient' : 'bg-card'}`} onClick={() => setDay(date)}><span className="text-xs">{name.slice(0, 3)}</span><span className="text-base font-bold leading-none">{Number(date.slice(8))}</span><span className={`h-1 w-1 rounded-full ${count ? 'bg-current' : 'bg-transparent'}`} aria-hidden="true" /></Button>; })}</div>
    {lessons.isLoading ? <div role="status" aria-label="Loading timetable" className="py-6 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
      : lessons.isError ? <div role="alert" className="flex items-center gap-3"><p className="text-sm flex-1">Could not load your timetable.</p><Button variant="outline" className="rounded-full" onClick={() => lessons.refetch()}>Retry</Button></div>
      : !lessons.data?.length ? <p className="text-sm text-muted-foreground py-2">{teacher ? 'No lessons for you this week. Your school adds them from its Timetable screen once you have joined with the staff code.' : 'No lessons this week. They appear once your school timetables a class you have joined.'}</p>
      : !rows.length ? <p className="text-sm text-muted-foreground py-2">No lessons on {weekDays[dayOfWeek(day) - 1]}.</p>
      : <ol className="space-y-2">{rows.map(l => { const label = changeLabel(l.change, l.mine, l.cover_name, l.teacher_name); const off = l.change === 'cancelled'; return <li key={`${l.slot_id}-${l.mine}`} className="flex gap-3 rounded-2xl border border-border p-3">
          <div className="w-14 shrink-0 text-xs text-muted-foreground"><span className="block font-semibold text-foreground">{hm(l.start_time)}</span>{hm(l.end_time)}<span className="block mt-1 truncate">{l.period_label}</span></div>
          <div className="flex-1 min-w-0 space-y-1"><p className={`font-semibold break-words ${off ? 'line-through text-muted-foreground' : ''}`}>{l.subject}</p><p className="text-xs text-muted-foreground break-words">{[l.mine === 'learn' ? (l.change === 'cover' ? l.cover_name : l.teacher_name) : l.class_name, l.room ? `Room ${l.room}` : null].filter(Boolean).join(' · ')}</p>{label && <Badge variant={off ? 'destructive' : 'secondary'} className="whitespace-normal">{label}</Badge>}{l.note && <p className="text-xs break-words">{l.note}</p>}</div>
        </li>; })}</ol>}
  </section>;
}
