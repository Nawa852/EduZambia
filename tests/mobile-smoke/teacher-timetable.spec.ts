import { test,expect } from '@playwright/test';
import { validateTimetable,restoreTimetable,type TeacherPeriod } from '../../src/lib/teacherTimetable';
const first:TeacherPeriod={id:'1',day:'Monday',start:'08:00',end:'08:40',className:'9A',subject:'Mathematics'};
test('teacher timetable rejects overlapping periods on the same day',()=>{
  expect(()=>validateTimetable([first,{...first,id:'2',start:'08:20',end:'09:00'}])).toThrow('overlap');
  expect(validateTimetable([first,{...first,id:'2',start:'08:40',end:'09:20'}])).toHaveLength(2);
});
test('teacher timetable rejects end times before start times',()=>{
  expect(()=>validateTimetable([{...first,end:'07:40'}])).toThrow('end after');
});
test('teacher timetable rejects impossible clock times and blank subjects',()=>{
  expect(()=>validateTimetable([{...first,start:'25:00'}])).toThrow();
  expect(()=>validateTimetable([{...first,subject:'   '}])).toThrow();
});
test('saved timetables preserve real class times across reload',()=>{
  expect(restoreTimetable(`<!--teacher-timetable:${encodeURIComponent(JSON.stringify([first]))}-->`)).toEqual([first]);
});