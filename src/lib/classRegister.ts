export const attendanceStatuses = ['present','absent','late','excused'] as const;
export function validateLearner(name:string,birth:string,today:string) {if(name.trim().length<2||name.length>160)return 'Enter a learner name from 2 to 160 characters.';if(birth&&birth>today)return 'Date of birth cannot be in the future.';return null;}
export function validateAttendance(date:string,today:string,status:string){if(!date||date>today)return 'Choose today or a past date.';if(!attendanceStatuses.includes(status as typeof attendanceStatuses[number]))return 'Choose an attendance status.';return null;}

/** Marks every listed learner who has no saved or pending mark as present; existing marks are never overwritten. */
export function markRestPresent<T extends { status: string; note: string }>(ids: string[], savedIds: string[], marks: Record<string, T>): Record<string, T | { status: string; note: string }> {
  const next: Record<string, T | { status: string; note: string }> = { ...marks };
  for (const id of ids) if (!savedIds.includes(id) && !next[id]) next[id] = { status: 'present', note: '' };
  return next;
}
