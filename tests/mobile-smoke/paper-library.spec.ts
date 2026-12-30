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
