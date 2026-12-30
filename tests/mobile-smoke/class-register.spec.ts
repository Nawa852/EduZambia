import {test,expect} from '@playwright/test';
import {validateLearner,validateAttendance} from '../../src/lib/classRegister';
import {lessonVariationEnabled} from '../../supabase/functions/ai-lesson-generator/variation';
test('learner name required and future birth rejected',()=>{expect(validateLearner('','', '2026-12-30')).toContain('name');expect(validateLearner('Chipo Banda','2027-01-01','2026-12-30')).toContain('future');expect(validateLearner('Chipo Banda','2013-05-10','2026-12-30')).toBeNull();});
test('unmarked and future attendance are not saved',()=>{expect(validateAttendance('2026-12-30','2026-12-30','unmarked')).toContain('status');expect(validateAttendance('2026-12-31','2026-12-30','present')).toContain('past');expect(validateAttendance('2026-12-30','2026-12-30','late')).toBeNull();});
test('only plain lesson generation varies; parent updates and revisions preserve facts',()=>{expect(lessonVariationEnabled()).toBe(true);expect(lessonVariationEnabled('Parent update',true)).toBe(false);expect(lessonVariationEnabled('Revise only spelling')).toBe(false);expect(lessonVariationEnabled(undefined,true)).toBe(false);});

test('mark everyone else present never overwrites saved or pending marks', async () => {
  const { markRestPresent } = await import('../../src/lib/classRegister');
  const next = markRestPresent(['a', 'b', 'c'], ['a'], { b: { status: 'late', note: 'bus' } });
  expect(next).toEqual({ b: { status: 'late', note: 'bus' }, c: { status: 'present', note: '' } });
});
