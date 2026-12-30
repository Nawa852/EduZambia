export const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
export const hm = (time: string) => time.slice(0, 5);
const parse = (iso: string) => new Date(`${iso}T12:00:00`);
const format = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => format(new Date());
/** 1 = Monday … 7 = Sunday, matching the database. */
export const dayOfWeek = (iso: string) => parse(iso).getDay() || 7;
export function addDays(iso: string, days: number) { const d = parse(iso); d.setDate(d.getDate() + days); return format(d); }
/** The Monday of the week holding this date. */
export const weekStart = (iso: string) => addDays(iso, 1 - dayOfWeek(iso));
/** Today on a school day, otherwise the next Monday. */
export const nextSchoolDay = (iso: string) => dayOfWeek(iso) <= 5 ? iso : addDays(iso, 8 - dayOfWeek(iso));

/** A period needs a name, must end after it starts, and may not overlap another period of the school day. */
export function validatePeriod(label: string, start: string, end: string, others: { start_time: string; end_time: string }[]): string | null {
  if (!label.trim()) return 'Give the period a name, such as Period 1 or Break.';
  if (!start || !end) return 'Choose a start and an end time.';
  if (hm(end) <= hm(start)) return 'The period must end after it starts.';
  if (others.some(o => hm(o.start_time) < hm(end) && hm(o.end_time) > hm(start))) return 'This time overlaps another period.';
  return null;
}

const clashes: [string, string][] = [
  ['timetable_teacher_clash', 'That teacher already has a lesson in this period.'],
  ['timetable_room_clash', 'That room is already in use in this period.'],
  ['timetable_class_clash', 'This class already has a lesson in this period.'],
  ['school_periods_school_id_start_time_key', 'Another period already starts at that time.'],
  ['school_substitutions_slot_id_lesson_date_key', 'This lesson already has a change on that date. Remove it first.'],
];
/** Turns a database refusal into a sentence the school can act on. */
export function timetableError(message: string): string {
  const clash = clashes.find(([key]) => message.includes(key));
  if (clash) return clash[1];
  const coded = message.match(/^[A-Z_]+: (.+)$/);
  return coded ? coded[1] : message;
}

/** The short label shown beside a lesson that differs from the usual timetable; null when nothing changed. */
export function changeLabel(change: string, mine: string, coverName: string | null, teacherName: string): string | null {
  if (change === 'cancelled') return 'Cancelled';
  if (change === 'cover') return mine === 'cover' ? `You cover for ${teacherName}` : `Cover: ${coverName || 'another teacher'}`;
  if (change === 'room') return 'Room changed';
  return null;
}
