export interface GroundingTopic { code: string | null; title: string; objectives: string[] | null; source_page?: number | null }

export function groundSchemeWeek<T extends { topic?: string; specificOutcomes?: string; references?: string }>(week: T, topic: GroundingTopic | undefined, reference: string): T {
  if (!topic) return week;
  return { ...week, topic: `${topic.code || ''} ${topic.title}`.trim(), specificOutcomes: (topic.objectives || []).join('; '), references: `${reference}${topic.source_page ? `; PDF page ${topic.source_page}` : ''}` };
}