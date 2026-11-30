import { z } from 'zod';
export const schoolDays=['Monday','Tuesday','Wednesday','Thursday','Friday'] as const;
export interface TeacherPeriod {id:string;day:string;start:string;end:string;className:string;subject:string}
const periodSchema=z.object({id:z.string(),day:z.enum(schoolDays),start:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),end:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),className:z.string().trim().min(1),subject:z.string().trim().min(1)});
export function validateTimetable(periods:TeacherPeriod[]) {
  z.array(periodSchema).parse(periods);
  for(const period of periods) {
    if(period.start>=period.end)throw new Error('Each period must end after it starts.');
    if(periods.some(other=>other.id!==period.id && other.day===period.day && other.start<period.end && other.end>period.start))throw new Error('Teaching periods cannot overlap on the same day.');
  }
  return periods;
}
export function timetableSource(periods:TeacherPeriod[]) {
  return `Teacher timetable\n\n| Day | Time | Class | Subject |\n| --- | --- | --- | --- |\n${periods.map(period=>`| ${period.day} | ${period.start}–${period.end} | ${period.className.replace(/\|/g,'/')} | ${period.subject.replace(/\|/g,'/')} |`).join('\n')}`;
}
export function restoreTimetable(content:string):TeacherPeriod[] {
  const match=content.match(/<!--teacher-timetable:([^]*?)-->/);
  if(!match)return [];
  return validateTimetable(JSON.parse(decodeURIComponent(match[1])));
}