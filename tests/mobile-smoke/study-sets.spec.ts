import { test, expect } from '@playwright/test';
import { studyPackSchema, parseStudyPack, serializeStudySet, parseStudySet, recallCounts, blankQuestion, type SavedStudySet } from '../../src/lib/studySets';
const pack=parseStudyPack({title:'Cells',summary:'Cells have a nucleus.',flashcards:[{q:'What stores DNA?',a:'The nucleus stores DNA.'},{q:'Where do reactions occur?',a:'Cytoplasm hosts cellular reactions.'}]});
test('saved study sets preserve generated content source and recall across reload',()=>{
 const value:SavedStudySet={version:1,kind:'study-set',pack,source:'My biology notes',recall:{'0':'mastered'},quizScore:2};
 expect(parseStudySet(serializeStudySet(value))).toEqual(value);
 expect(recallCounts(value)).toEqual({unfamiliar:1,learning:0,familiar:0,mastered:1});
});
test('ordinary notes and malformed study packs cannot be opened as study sets',()=>{
 expect(parseStudySet('Lesson notes')).toBeNull();
 expect(parseStudySet(JSON.stringify({version:1,kind:'study-set',pack:{title:'Empty',summary:''}}))).toBeNull();
 expect(studyPackSchema.safeParse({...pack,quiz:[{question:'Test',options:['A','B'],correct:2}]}).success).toBe(false);
});
test('fill in the blank uses the actual saved answer rather than inventing content',()=>{
 expect(blankQuestion('The nucleus stores DNA.')).toEqual({question:'The ________ stores DNA.',answer:'nucleus'});
 expect(blankQuestion('A B C')).toBeNull();
});
test('assigned sets report mastery and quiz percent, and class totals count only enrolled learners', async () => {
  const { assignmentProgress, assignmentSummary, parseStudySet, serializeStudySet } = await import('../../src/lib/studySets');
  const pack = { title: 'T', subject: 'Biology', level: 'G9', summary: 's', keyPoints: [], outline: [], studyPlan: [], flashcards: [{ q: 'a', a: 'b' }, { q: 'c', a: 'd' }, { q: 'e', a: 'f' }, { q: 'g', a: 'h' }], quiz: [{ question: 'q', options: ['x', 'y'], correct: 0, explanation: '' }, { question: 'r', options: ['x', 'y'], correct: 1, explanation: '' }] };
  const id = '11111111-2222-3333-4444-555555555555';
  const set = parseStudySet(serializeStudySet({ version: 1, kind: 'study-set', pack, source: '', recall: { '0': 'mastered', '1': 'familiar', '2': 'learning' }, quizScore: 1, assignmentId: id }))!;
  expect(set.assignmentId).toBe(id);
  expect(assignmentProgress(set)).toEqual({ cards_total: 4, cards_known: 2, mastery_percent: 50, quiz_percent: 50 });
  expect(assignmentProgress({ ...set, quizScore: undefined }).quiz_percent).toBeNull();
  expect(assignmentSummary(['a', 'b', 'c'], [{ student_id: 'a', mastery_percent: 50 }, { student_id: 'b', mastery_percent: 100 }, { student_id: 'gone', mastery_percent: 0 }])).toEqual({ total: 3, started: 2, average: 75 });
});
