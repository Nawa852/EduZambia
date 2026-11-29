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