import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, CircleCheck, ClipboardCheck, Clock, Plus, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/components/Auth/AuthProvider';
import { useUserStats } from '@/hooks/useUserStats';
import { addStudyGoal, completeStudyGoal, formatFocus, greetingFor, loadStudentHomeStats, loadTeacherHomeStats } from '@/lib/homeStats';
import { toast } from 'sonner';

const WEEK_TARGET = 300;

function Streak({ days }: { days: number }) {
  return <div className="home-card flex items-center gap-3 px-4 py-3 shrink-0"><span className="text-2xl" aria-hidden="true">🔥</span><span><span className="block text-xl font-bold leading-none">{days}</span><span className="block text-xs text-muted-foreground mt-1">Day streak</span></span></div>;
}

function Stat({ icon: Icon, tone, label, value, caption, onView }: { icon: typeof Users; tone: string; label: string; value: string; caption: string; onView: () => void }) {
  return <div className="home-card p-4 sm:p-5 min-w-0">
    <div className="flex items-center gap-2.5"><span className={`home-icon ${tone}`}><Icon className="h-4 w-4" /></span><span className="font-semibold text-sm truncate">{label}</span></div>
    <p className="text-4xl font-bold mt-4 leading-none">{value}</p>
    <p className="text-sm text-muted-foreground mt-3">{caption}</p>
    <Button variant="link" onClick={onView} aria-label={`View ${label}`} className="h-auto p-0 mt-3 gap-1.5 text-primary">View <ArrowRight className="h-4 w-4" /></Button>
  </div>;
}

function PlanCard({ title, heading, text, action, onAction, onViewAll }: { title: string; heading: string; text: string; action: string; onAction: () => void; onViewAll: () => void }) {
  return <section className="home-card p-5 space-y-3">
    <div className="flex items-center gap-3"><span className="home-icon tone-brand h-10 w-10"><BookOpen className="h-5 w-5" /></span><h2 className="text-lg font-semibold flex-1">{title}</h2><Button variant="link" onClick={onViewAll} className="h-auto p-0 text-primary">View all</Button></div>
    <div><h3 className="text-xl font-bold break-words">{heading}</h3><p className="text-sm text-muted-foreground mt-1">{text}</p></div>
    <Button onClick={onAction} className="bg-brand-gradient w-full h-14 rounded-full text-base font-semibold relative">{action}<span className="absolute right-4 grid place-items-center h-8 w-8 rounded-full bg-primary-foreground/20"><ChevronRight className="h-4 w-4" /></span></Button>
  </section>;
}

export default function HomeOverview({ teacher, userName, lastPlan, onTool, onView }: { teacher: boolean; userName: string; lastPlan?: string; onTool: (tool: string | null) => void; onView: (view: string) => void }) {
  const { user } = useAuth();
  const { stats } = useUserStats();
  const client = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [goal, setGoal] = useState('');
  const teacherStats = useQuery({ queryKey: ['teacher-home', user?.id], queryFn: () => { if (!user) throw new Error('Sign in required'); return loadTeacherHomeStats(user.id); }, enabled: !!user && teacher });
  const studentStats = useQuery({ queryKey: ['student-home', user?.id], queryFn: () => { if (!user) throw new Error('Sign in required'); return loadStudentHomeStats(user.id); }, enabled: !!user && !teacher });
  const now = new Date();
  const first = userName.split(' ')[0];
  const t = teacherStats.data; const s = studentStats.data;
  const number = (value: number | undefined) => teacherStats.isLoading ? '…' : String(value ?? 0);
  const today = now.toISOString().slice(0, 10);
  const open = (s?.goals ?? []).filter(g => !g.completed);
  const done = (s?.goals ?? []).filter(g => g.completed).length;
  const next = open[0];
  const saveGoal = async () => {
    if (!user || !goal.trim()) return;
    try { await addStudyGoal(user.id, goal.trim()); setGoal(''); setAdding(false); await client.invalidateQueries({ queryKey: ['student-home'] }); }
    catch { toast.error('Could not save your goal'); }
  };
  return <section aria-label="Home" className="space-y-4">
    <header><h1 className="text-3xl sm:text-4xl font-bold leading-tight break-words">{greetingFor(now.getHours())}, {first}! <span aria-hidden="true">👋</span></h1><p className="text-muted-foreground mt-2">{teacher ? 'Everything from your own classes — nothing simulated.' : "Let's make today count."}</p></header>
    <div className="flex items-stretch gap-3 justify-between">
      {teacher ? <div className="home-card flex items-center gap-3 px-4 py-3 flex-1 min-w-0"><CalendarDays className="h-5 w-5 text-muted-foreground shrink-0" /><span className="font-semibold truncate">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span></div> : <span />}
      <Streak days={stats.current_streak} />
    </div>
    {teacher ? <>
      {teacherStats.isError && <p role="alert" className="text-sm text-destructive">Could not load your class numbers. <Button variant="link" className="h-auto p-0" onClick={() => teacherStats.refetch()}>Retry</Button></p>}
      <div className="grid grid-cols-2 gap-3">
        <Stat icon={BookOpen} tone="tone-blue" label="My Classes" value={number(t?.classes)} caption="Active classes" onView={() => onView('classes')} />
        <Stat icon={Users} tone="tone-green" label="Students" value={number(t?.students)} caption="Enrolled" onView={() => onTool('students')} />
        <Stat icon={ClipboardCheck} tone="tone-violet" label="To grade" value={number(t?.toGrade)} caption="Submissions" onView={() => onTool('grading')} />
        <Stat icon={TrendingUp} tone="tone-orange" label="Avg. score" value={teacherStats.isLoading ? '…' : t?.average == null ? '—' : `${t.average}%`} caption={t?.average == null ? 'No graded work yet' : 'All graded work'} onView={() => onTool('results')} />
      </div>
      <PlanCard title="Teaching Plan" heading={lastPlan ? lastPlan : 'No lesson scheduled'} text={lastPlan ? 'Your most recent lesson plan.' : 'Add a teaching goal to plan your day.'} action="Start Planning" onAction={() => onTool('lesson-plan')} onViewAll={() => onView('documents')} />
    </> : <>
      <>{studentStats.isError && <p role="alert" className="text-sm text-destructive">Could not load your study progress. <Button variant="link" className="h-auto p-0" onClick={()=>studentStats.refetch()}>Retry</Button></p>}<div className="grid grid-cols-2 gap-3">
        <div className="home-card p-4 sm:p-5 min-w-0">
          <div className="flex items-center gap-2.5"><span className="home-icon tone-green"><Clock className="h-4 w-4" /></span><span className="font-semibold text-sm">Focus Time</span></div>
          <p className="text-3xl font-bold mt-4 leading-tight">{formatFocus(s?.focusToday ?? 0)}<br />today</p>
          <p className="text-sm text-muted-foreground mt-3">{s?.focusWeek ?? 0}/{WEEK_TARGET} min this week</p>
          <div className="h-2 rounded-full bg-muted mt-3 overflow-hidden" role="progressbar" aria-label="Weekly focus" aria-valuemin={0} aria-valuemax={WEEK_TARGET} aria-valuenow={Math.min(WEEK_TARGET, s?.focusWeek ?? 0)}><div className="h-full rounded-full bg-success" style={{ width: `${Math.min(100, ((s?.focusWeek ?? 0) / WEEK_TARGET) * 100)}%` }} /></div>
        </div>
        <div className="home-card p-4 sm:p-5 min-w-0">
          <div className="flex items-center gap-2.5"><span className="home-icon tone-violet"><CircleCheck className="h-4 w-4" /></span><span className="font-semibold text-sm">Tasks Done</span></div>
          <p className="text-4xl font-bold mt-4 leading-none">{done}</p>
          <p className="text-sm text-muted-foreground mt-3">{(s?.goals ?? []).length ? `${open.length} still to do` : 'nothing planned yet'}</p>
          {adding ? <form className="mt-3 flex gap-2" onSubmit={e => { e.preventDefault(); void saveGoal(); }}><Input autoFocus aria-label="New goal" placeholder="e.g. Revise algebra" value={goal} onChange={e => setGoal(e.target.value)} className="h-10 min-w-0" /><Button type="submit" size="icon" aria-label="Save goal" className="shrink-0"><Check className="h-4 w-4" /></Button></form> : <Button variant="outline" onClick={() => setAdding(true)} className="mt-3 rounded-full gap-2"><Plus className="h-4 w-4" />Add a goal</Button>}
        </div>
      </div>
      </><PlanCard title="Study Plan" heading={next ? next.title : 'No task scheduled'} text={next ? (next.due_date && next.due_date <= today ? 'Due today' : `Due ${next.due_date ?? 'soon'}`) : 'Add a study goal to plan your day.'} action="Start Session" onAction={() => onTool(null)} onViewAll={() => setAdding(true)} />
      {next && <Button variant="ghost" className="w-full rounded-full gap-2" onClick={async () => { try { await completeStudyGoal(next.id); await client.invalidateQueries({ queryKey: ['student-home'] }); } catch { toast.error('Could not update your goal'); } }}><Check className="h-4 w-4" />Mark “{next.title}” done</Button>}
    </>}
  </section>;
}
