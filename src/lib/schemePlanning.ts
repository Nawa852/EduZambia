import type { CurriculumCompetence, CurriculumTopic } from './curriculum';

export type SchemeWeekKind = 'Teaching' | 'Revision' | 'Test' | 'Break';

export interface SchemeWeekPlan {
  wk: number;
  kind: SchemeWeekKind;
  eventLabel: string;
  topicId: string;
  competenceIds: string[];
}

export function emptySchemePlans(): SchemeWeekPlan[] {
  return Array.from({ length: 13 }, (_, index) => ({
    wk: index + 1,
    kind: 'Teaching',
    eventLabel: '',
    topicId: '',
    competenceIds: [],
  }));
}

/** Distribute the verified syllabus in source order without inventing test or revision weeks. */
export function autoSchemePlans(topics: CurriculumTopic[], competences: CurriculumCompetence[]): SchemeWeekPlan[] {
  return emptySchemePlans().map((plan, index) => {
    const topic = topics[Math.floor(index * topics.length / 13)];
    return {
      ...plan,
      topicId: topic?.id || '',
      competenceIds: topic ? competences.filter(competence => competence.topic_id === topic.id).map(competence => competence.id) : [],
    };
  });
}

export function schemePlanSelection(plan: SchemeWeekPlan, topics: CurriculumTopic[], competences: CurriculumCompetence[]) {
  const topic = topics.find(item => item.id === plan.topicId);
  const selectedCompetences = competences.filter(competence => competence.topic_id === topic?.id && plan.competenceIds.includes(competence.id));
  return { topic, competences: selectedCompetences };
}

export function schemePlanReady(plans: SchemeWeekPlan[]) {
  return plans.every(plan => {
    if (plan.kind === 'Test' || plan.kind === 'Break') return plan.eventLabel.trim().length > 0;
    return !!plan.topicId;
  });
}
