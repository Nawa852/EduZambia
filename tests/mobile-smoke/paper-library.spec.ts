import { test, expect } from '@playwright/test';
import { drivePreviewUrl, paperSession, exploreQuery } from '../../src/lib/paperLibrary';
test('Drive download link becomes an in-app preview', () => {
  expect(drivePreviewUrl('https://drive.google.com/uc?export=download&id=17AcLAAx_Oce-6')).toBe('https://drive.google.com/file/d/17AcLAAx_Oce-6/preview');
  expect(drivePreviewUrl(null)).toBeNull();
});
test('GCE sittings are labelled only when the title says so', () => {
  expect(paperSession('G12 Commerce 2024 GCE')).toBe(' (GCE)');
  expect(paperSession('G12 Commerce 2024 P1')).toBe('');
});
test('Explore searches what the learner typed, else the chosen subject', () => {
  expect(exploreQuery('Biology', ' photosynthesis ')).toBe('photosynthesis');
  expect(exploreQuery('Biology', '')).toBe('Biology revision');
});
import { audiobookTitle, quizCorrect, simulationQuiz, uniqueAudiobooks } from '../../src/lib/simulationQuiz';
test('stored audiobooks show once per title with a readable name', () => {
  expect(audiobookTitle('SUTUPU_SA_LIPYEA(0)-2.m4a')).toBe('Sutupu Sa Lipyea');
  const list = uniqueAudiobooks([{ name: '.lovkeep' }, { name: 'SUTUPU_SA_LIPYEA(0).m4a' }, { name: 'SUTUPU_SA_LIPYEA(0)-2.m4a' }, { name: 'Kizebonwa(0).mp3' }]);
  expect(list.map(b => b.title)).toEqual(['Kizebonwa', 'Sutupu Sa Lipyea']);
});
test('every 3D quiz answer is one of its options, and tap questions accept only the right part', () => {
  for (const items of Object.values(simulationQuiz)) for (const item of items) if (item.options) expect(item.options).toContain(item.answer);
  expect(quizCorrect(simulationQuiz.body[0], '1')).toBe(true);
  expect(quizCorrect(simulationQuiz.body[0], '2')).toBe(false);
});
import { masteryPercent, parseStudySet, removeCard, reviewQueue, serializeStudySet, studyPreferences, type SavedStudySet } from '../../src/lib/studySets';
const sample: SavedStudySet = { version: 1, kind: 'study-set', source: '', planDone: ['1:Read notes'], recall: { '0': 'mastered', '1': 'learning', '3': 'familiar' }, pack: { title: 'T', subject: 'S', level: 'L', summary: 'Sum', keyPoints: [], outline: [], quiz: [], studyPlan: [], flashcards: [{ q: 'a', a: '1' }, { q: 'b', a: '2' }, { q: 'c', a: '3' }, { q: 'd', a: '4' }] } };
test('study set progress: known share, review order and plan ticks survive saving', () => {
  expect(masteryPercent(sample)).toBe(50);
  expect(reviewQueue(sample)).toEqual([2, 1]);
  expect(parseStudySet(serializeStudySet(sample))?.planDone).toEqual(['1:Read notes']);
});
test('deleting a card keeps the other cards’ progress on the right cards', () => {
  const next = removeCard(sample, 1);
  expect(next.pack.flashcards.map(c => c.q)).toEqual(['a', 'c', 'd']);
  expect(next.recall).toEqual({ '0': 'mastered', '2': 'familiar' });
});
test('creation preferences are only sent when the learner set them', () => {
  expect(studyPreferences('Standard', '', '', '')).toBe('');
  expect(studyPreferences('Challenging', '', '2027-03-01', '')).toContain('2027-03-01');
});

test('audiobooks resume where the listener stopped, but restart when barely begun or finished', async () => {
  const { resumeAt, listenedPercent } = await import('../../src/lib/simulationQuiz');
  expect(resumeAt(125.7, 5880)).toBe(125);
  expect(resumeAt(3, 5880)).toBe(0);
  expect(resumeAt(5875, 5880)).toBe(0);
  expect(listenedPercent(1470, 5880)).toBe(25);
  expect(listenedPercent(10, 0)).toBe(0);
});
