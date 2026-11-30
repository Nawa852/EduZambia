import { test, expect } from '@playwright/test';
import { restoreTeacherDraft, saveTeacherDraft, teacherExportText, type TeacherDocumentDraft } from '../../src/lib/teacherDocumentDraft';
const draft:TeacherDocumentDraft={version:1,title:'Fractions test',body:'1. Add one half and one quarter.',markingKey:'1. Three quarters (2 marks).',subject:'Mathematics',grade:'Grade 9',duration:'40',cover:true,source:'Fractions syllabus',brief:'Mixed ability',provenance:{title:'CDC Mathematics',url:'https://example.org/syllabus.pdf',status:'syllabus_verified',framework:'OBC'}};
test('saved teacher documents retain editable output and source metadata across reload',()=>{
  expect(restoreTeacherDraft({title:draft.title,content:saveTeacherDraft(draft)})).toEqual(draft);
});
test('learner paper export excludes the private marking key',()=>{
  const paper=teacherExportText(draft,'document');
  expect(paper).toContain('Add one half');expect(paper).not.toContain('Three quarters');
});
test('answer-key-only export excludes learner questions',()=>{
  const key=teacherExportText(draft,'key');expect(key).toContain('Three quarters');expect(key).not.toContain('Add one half');
});
test('legacy notes and marking keys remain independently editable',()=>{
  const restored=restoreTeacherDraft({title:'Old test',content:'Questions\n\n## Marking key\nAnswers\n\nSource: Manual\nVerification: Not verified'});
  expect(restored.body).toBe('Questions');expect(restored.markingKey).toBe('Answers');expect(restored.provenance.status).toBe('Not verified');
});