import { supabase } from '@/integrations/supabase/client';

const db = supabase as any;

export { averagePercent, greetingFor, formatFocus } from './homeStatsRules';
import { averagePercent } from './homeStatsRules';

export interface TeacherHomeStats { classes: number; students: number; toGrade: number; average: number | null }

export async function loadTeacherHomeStats(userId: string): Promise<TeacherHomeStats> {
  const { data: classes, error } = await db.from('classes').select('id').eq('teacher_id', userId);
  if (error) throw error;
  const classIds = (classes ?? []).map((c: any) => c.id);
  let students = 0;
  if (classIds.length) {
    const { data, error: enrollmentError } = await db.from('class_enrollments').select('student_id').in('class_id', classIds).eq('status', 'active');
    if (enrollmentError) throw enrollmentError;
    students = new Set((data ?? []).map((e: any) => e.student_id)).size;
  }
  let toGrade = 0; let average: number | null = null;
  const { data: courses, error: courseError } = await db.from('courses').select('id').eq('created_by', userId);
  if (courseError) throw courseError;
  if (courses?.length) {
    const { data: assignments, error: assignmentError } = await db.from('assignments').select('id,max_score').in('course_id', courses.map((c: any) => c.id));
    if (assignmentError) throw assignmentError;
    if (assignments?.length) {
      const ids = assignments.map((a: any) => a.id);
      const max = Object.fromEntries(assignments.map((a: any) => [a.id, a.max_score]));
      const [pending, graded] = await Promise.all([
        db.from('submissions').select('id', { count: 'exact', head: true }).in('assignment_id', ids).is('graded_at', null),
        db.from('submissions').select('assignment_id,score').in('assignment_id', ids).not('graded_at', 'is', null).order('graded_at', { ascending: false }).limit(1000),
      ]);
      if (pending.error) throw pending.error;
      if (graded.error) throw graded.error;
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
  if (focus.error) throw focus.error;
  if (goals.error) throw goals.error;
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
