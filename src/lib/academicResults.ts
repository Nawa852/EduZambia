import { z } from 'zod';
export const resultSettingsSchema = z.object({
  title: z.string().trim().min(1).max(160), term: z.string().trim().min(1).max(40),
  year: z.coerce.number().int().min(2000).max(2200), kind: z.enum(['interim','final']),
  maximum: z.coerce.number().positive().max(10000), pass: z.preprocess(v => typeof v === 'string' && !v.trim() ? NaN : v, z.coerce.number().min(0).max(100)),
  certificate: z.number().min(0).max(100).nullable(),
});
export type ResultState = 'draft'|'submitted'|'approved'|'published';
export function resultActions(state: ResultState, teacher: boolean, owner: boolean): string[] {
  if (state==='draft') return teacher ? ['submit'] : [];
  if (state==='submitted') return owner ? ['approve','return'] : [];
  if (state==='approved') return owner ? ['publish','return'] : [];
  return [];
}
export function markPercent(mark: number | null, maximum: number) { return mark===null || maximum<=0 ? null : Math.round(mark/maximum*1000)/10; }
export function certificateEligible(state: ResultState,status: string,mark: number|null,maximum:number,threshold:number|null) {
  return state==='published' && status==='marked' && mark!==null && maximum>0 && threshold!==null && mark/maximum*100>=threshold;
}
export function validateResultEntry(status:string,mark:string,maximum:number) {
  if (!['pending','marked','absent','exempt'].includes(status)) return 'Choose a valid result status.';
  if (status!=='marked') return null;
  if (!mark.trim() || !Number.isFinite(Number(mark)) || Number(mark)<0 || Number(mark)>maximum) return `Use a mark from 0 to ${maximum}.`;
  return null;
}
