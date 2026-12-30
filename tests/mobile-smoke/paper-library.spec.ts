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
