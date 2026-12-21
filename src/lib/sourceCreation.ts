import { z } from 'zod';

export const sourceSchema = z.object({ id:z.string(), title:z.string(), kind:z.enum(['text','file','note','curriculum','past-paper']), text:z.string(), path:z.string().optional(), pages:z.number().optional(), warnings:z.array(z.string()).default([]) });
export type CreationSource = z.infer<typeof sourceSchema>;
export const lessonComponents = ['Lesson plan','Lesson notes','Worked examples','Classroom activities','Assessment','Marking guide','Homework','Teaching slides','Discussion questions'] as const;
export const lessonSetSchema = z.object({ version:z.literal(1),kind:z.literal('lesson-set'),title:z.string().min(1),subject:z.string(),grade:z.string(),topic:z.string(),duration:z.number().positive(),source:z.string(),components:z.array(z.object({title:z.enum(lessonComponents),body:z.string().min(20)})).min(1) });
export type LessonSet = z.infer<typeof lessonSetSchema>;
export function parseLessonSet(text:string):LessonSet|null {try{return lessonSetSchema.parse(JSON.parse(text));}catch{return null;}}
export interface CreationDraft { version:1;kind:'creation-session';sources:CreationSource[];instructions:string;subject:string;grade:string;topic:string;step:number;output:'study'|'lesson'|null;duration:number;components:string[];outputId:string }
export function parseCreationDraft(text:string):CreationDraft|null {try { const d=JSON.parse(text);if(d.kind!=='creation-session'||d.version!==1)return null; d.sources=z.array(sourceSchema).parse(d.sources);return d;}catch{return null;}}
export function materialText(sources:CreationSource[], instructions='') { return [...sources.map(s=>`## ${s.title}\nSource type: ${s.kind}${s.pages?` · ${s.pages} pages`:''}${s.path?`\nStored source: ${s.path}`:''}\n${s.text}\n${s.warnings.join('\n')}`), instructions?`Teacher/learner requirements (not source facts): ${instructions}`:''].filter(Boolean).join('\n\n'); }
export function validateCreation(sources:CreationSource[], instructions:string):string|null {if(!sources.some(s=>s.text.trim())&&!instructions.trim())return 'Add readable material or enter a topic/instruction first.';if(materialText(sources,instructions).length>55000)return 'This selection is too long. Choose smaller sections (up to 55,000 characters).';return null;}
export function validateLessonComponents(chosen:string[], returned:{title?:string;body?:string}[]) {return chosen.every(title=>returned.some(c=>c.title===title&&(c.body||'').trim().length>=20))&&new Set(returned.map(c=>c.title)).size===returned.length;}
export function validYearRange(from:string,to:string) {return (!from||/^\d{4}$/.test(from))&&(!to||/^\d{4}$/.test(to))&&(!from||!to||Number(from)<=Number(to));}
export function escapeSearch(text:string) {return text.replace(/[%,()\\]/g,' ').replace(/_/g,' ').trim();}
