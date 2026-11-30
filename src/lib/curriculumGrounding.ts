import type { CurriculumSelection } from '@/components/Curriculum/CurriculumPicker';

export interface GroundingTopic { code: string | null; title: string; objectives: string[] | null; source_page?: number | null }

export function studyCurriculumContext(selection: CurriculumSelection | null) {
  if (!selection?.subject || !selection.topic) return null;
  return {
    subject: selection.subject.name,
    grade: selection.grade,
    framework: selection.subject.framework,
    topic: {
      code: selection.topic.code,
      title: selection.topic.title,
      objectives: selection.topic.objectives || [],
      sourcePage: selection.topic.source_page || null,
    },
    source: {
      title: selection.subject.source_title,
      url: selection.subject.syllabus_url,
      verificationStatus: selection.subject.verification_status,
    },
  };
}

export type StudyCurriculumContext = NonNullable<ReturnType<typeof studyCurriculumContext>>;

export function curriculumSourceText(context: StudyCurriculumContext | null): string {
  if (!context) return '';
  return [
    `${context.subject} · ${/^\d+$/.test(context.grade) ? `Grade ${context.grade}` : context.grade} · ${context.topic.code || ''} ${context.topic.title}`.replace(/\s+/g, ' ').trim(),
    ...context.topic.objectives,
    `Source: ${context.source.title || 'Not recorded'}`,
    `Source URL: ${context.source.url || 'Not recorded'}`,
    `PDF page: ${context.topic.sourcePage || 'Not recorded'}`,
    `Verification: ${context.source.verificationStatus}`,
  ].join('\n');
}

export function groundSchemeWeek<T extends { topic?: string; specificOutcomes?: string; references?: string }>(week: T, topic: GroundingTopic | undefined, reference: string): T {
  if (!topic) return week;
  return { ...week, topic: `${topic.code || ''} ${topic.title}`.trim(), specificOutcomes: (topic.objectives || []).join('; '), references: `${reference}${topic.source_page ? `; PDF page ${topic.source_page}` : ''}` };
}