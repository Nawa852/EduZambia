export const attendanceStatuses = ['present','absent','late','excused'] as const;
export function validateLearner(name:string,birth:string,today:string) {if(name.trim().length<2||name.length>160)return 'Enter a learner name from 2 to 160 characters.';if(birth&&birth>today)return 'Date of birth cannot be in the future.';return null;}
export function validateAttendance(date:string,today:string,status:string){if(!date||date>today)return 'Choose today or a past date.';if(!attendanceStatuses.includes(status as typeof attendanceStatuses[number]))return 'Choose an attendance status.';return null;}
