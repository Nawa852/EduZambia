import { supabase } from '@/integrations/supabase/client';

const db = supabase as any;

/** Average of score/max as a whole percentage; null when nothing is graded. */
export function averagePercent(rows: { score: number | null; max: number | null }[]): number | null {
  const valid = rows.filter(r => typeof r.score === 'number' && (r.max ?? 0) > 0);
  if (!valid.length) return null;
  return Math.round(valid.reduce((sum, r) => sum + (r.score as number) / (r.max as number), 0) / valid.length * 100);
}

export function greetingFor(hour: number): string {
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

export function formatFocus(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export interface TeacherHomeStats { classes: number; students: number; toGrade: number; average: number | null }

export async function loadTeacherHomeStats(userId: string): Promise<TeacherHomeStats> {
  const { data: classes, error } = await db.from('classes').select('id').eq('teacher_id', userId);
  if (error) throw error;
  const classIds = (classes ?? []).map((c: any) => c.id);
  let students = 0;
  if (classIds.length) {
    const { data } = await db.from('class_enrollments').select('student_id').in('class_id', classIds).eq('status', 'active');
    students = new Set((data ?? []).map((e: any) => e.student_id)).size;
  }
  let toGrade = 0; let average: number | null = null;
  const { data: courses } = await db.from('courses').select('id').eq('created_by', userId);
  if (courses?.length) {
    const { data: assignments } = await db.from('assignments').select('id,max_score').in('course_id', courses.map((c: any) => c.id));
    if (assignments?.length) {
      const ids = assignments.map((a: any) => a.id);
      const max = Object.fromEntries(assignments.map((a: any) => [a.id, a.max_score]));
      const [pending, graded] = await Promise.all([
        db.from('submissions').select('id', { count: 'exact', head: true }).in('assignment_id', ids).is('graded_at', null),
        db.from('submissions').select('assignment_id,score').in('assignment_id', ids).not('graded_at', 'is', null).order('graded_at', { ascending: false }).limit(1000),
      ]);
      toGrade = pending.count ?? 0;
      average = averagePercent((graded.data ?? []).map((s: any) => ({ score: s.score, max: max[s.assignment_id] })));
    }
  }
  return { classes: classIds.length, students, toGrade, average };
}

export interface StudyGoal { id: string; title: string; completed: boolean; due_date: string | null }
export interface StudentHomeStats { focusToday: number; focusWeek: number; goals: StudyGoal[] }

export async function loadStudentHomeStats(userId: string): Promise<StudentHomeStats> {
  const now = new Date();
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(dayStart); weekStart.setDate(dayStart.getDate() - ((dayStart.getDay() + 6) % 7));
  const [focus, goals] = await Promise.all([
    db.from('focus_sessions').select('focus_minutes,started_at').eq('user_id', userId).gte('started_at', weekStart.toISOString()),
    db.from('study_goals').select('id,title,completed,due_date').eq('user_id', userId).order('due_date', { ascending: true }).limit(50),
  ]);
  const sessions = focus.data ?? [];
  return {
    focusWeek: sessions.reduce((s: number, r: any) => s + (r.focus_minutes || 0), 0),
    focusToday: sessions.filter((r: any) => new Date(r.started_at) >= dayStart).reduce((s: number, r: any) => s + (r.focus_minutes || 0), 0),
    goals: goals.data ?? [],
  };
}

export async function addStudyGoal(userId: string, title: string) {
  const { error } = await db.from('study_goals').insert({ user_id: userId, title, goal_type: 'session', target: 30, current: 0, due_date: new Date().toISOString().slice(0, 10), completed: false });
  if (error) throw error;
}

export async function completeStudyGoal(id: string) {
  const { error } = await db.from('study_goals').update({ completed: true }).eq('id', id);
  if (error) throw error;
}
