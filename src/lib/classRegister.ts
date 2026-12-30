export const attendanceStatuses = ['present','absent','late','excused'] as const;
export function validateLearner(name:string,birth:string,today:string) {if(name.trim().length<2||name.length>160)return 'Enter a learner name from 2 to 160 characters.';if(birth&&birth>today)return 'Date of birth cannot be in the future.';return null;}
export function validateAttendance(date:string,today:string,status:string){if(!date||date>today)return 'Choose today or a past date.';if(!attendanceStatuses.includes(status as typeof attendanceStatuses[number]))return 'Choose an attendance status.';return null;}

/** Marks every listed learner who has no saved or pending mark as present; existing marks are never overwritten. */
export function markRestPresent<T extends { status: string; note: string }>(ids: string[], savedIds: string[], marks: Record<string, T>): Record<string, T | { status: string; note: string }> {
  const next: Record<string, T | { status: string; note: string }> = { ...marks };
  for (const id of ids) if (!savedIds.includes(id) && !next[id]) next[id] = { status: 'present', note: '' };
  return next;
}

/** Share of marked attendance that was present or late; null when nothing was marked, so "no data" is never shown as 0%. */
export function attendanceRate(present: number, late: number, absent: number, excused: number): number | null {
  const marked = present + late + absent + excused;
  return marked ? Math.round((present + late) / marked * 100) : null;
}
export function validateSchoolEvent(title: string, start: string, end: string): string | null {
  if (!title.trim()) return 'Give the event a title';
  if (!start) return 'Choose a start date';
  if (end && end < start) return 'The end date cannot be before the start date';
  return null;
}
