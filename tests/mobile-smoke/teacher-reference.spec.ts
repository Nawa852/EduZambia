import { test,expect } from '@playwright/test';
import { teacherTemplateInstructions,teacherToolDefinitions,type TeacherSetup } from '../../src/lib/teacherTemplates';
import { canCreateForRole } from '../../src/lib/workspaceCreation';
import { saveTeacherDraft,restoreTeacherDraft } from '../../src/lib/teacherDocumentDraft';
const setup:TeacherSetup={school:'Example School',teacher:'Teacher',tsNo:'TS12345',department:'Computer Science',subject:'Computer Science',grade:'Form 3',duration:'40',date:'',reading:'Standard',detail:'Full plan',environment:'Natural',exercise:true,homework:true,references:'Teacher supplied textbook page 12',term:'1',year:'2026',classes:'3A'};
test('sample lesson output requests the four progression columns and supplied duration',()=>{
  const prompt=teacherTemplateInstructions('lesson-plan',setup);
  expect(prompt).toContain("CONTENT | TEACHER'S ACTIVITY | LEARNERS' ACTIVITY | METHOD");
  expect(prompt).toContain('exactly 40 minutes');expect(prompt).toContain("Leave LEARNER'S EVALUATION and TEACHER'S EVALUATION as blank lines");
});
test('teacher-selected references cannot be replaced with invented books or pages',()=>{
  expect(teacherTemplateInstructions('scheme',setup)).toContain('Use only the teacher-listed references');
  expect(teacherTemplateInstructions('lesson-plan',setup)).toContain('never invent books, authors, modules, page numbers');
});
test('new teacher planning tools are excluded from student creation',()=>{
  for(const kind of ['content-map','analysis-grid','work-plan','sba','syllabus']){expect(canCreateForRole('student',kind)).toBe(false);expect(canCreateForRole('teacher',kind)).toBe(true);}
  expect(teacherToolDefinitions.find(tool=>tool.id==='analysis-grid')?.title).toBe('Analysis Grid');
});
test('lesson wizard preserves selected reading level and teaching environment on reopen',()=>{
  const draft={version:1 as const,title:'Python',body:'Lesson text',markingKey:'',subject:'Computer Science',grade:'Form 3',duration:'40',cover:false,source:'Source',brief:'',provenance:{url:null,title:null,status:'Not verified',framework:'Manual'},setup:{reading:'Simple',detail:'Full plan',environment:'Natural',exercise:true,homework:false,date:'',references:'Teacher handout',term:'1',year:'2026',classes:'3A'}};
  expect(restoreTeacherDraft({title:draft.title,content:saveTeacherDraft(draft)}).setup).toEqual(draft.setup);
});