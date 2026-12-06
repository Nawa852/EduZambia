export interface AssessmentSpecification {
  id: string;
  subject_name: string;
  exam_code: string;
  source_url: string;
  source_title: string;
  source_page: number | null;
  specification: {
    overview?: string;
    facts?: string[];
    scoring_summary?: string;
    final_examination?: {
      duration_minutes?: number;
      total_marks?: number;
      item_count?: number;
      confidence?: string;
    };
  };
}

const aliases: Record<string, string[]> = {
  Mathematics: ['Mathematics I'],
  'Mathematics I': ['Mathematics I'],
  'Mathematics II': ['Mathematics II'],
  French: ['French Language'],
  Chinese: ['Chinese Language'],
  'Music Art': ['Musical Art'],
  'Information and Communication Technology': ['Information and Communication Technology'],
};

/** Only high-confidence values may be suggested; teacher-entered settings remain authoritative. */
export function officialAssessmentDefaults(spec: AssessmentSpecification | null) {
  const final = spec?.specification.final_examination;
  if (!spec || final?.confidence !== 'high') return {};
  return {
    ...(Number.isFinite(final.duration_minutes) ? { duration: final.duration_minutes } : {}),
    ...(Number.isFinite(final.total_marks) ? { totalMarks: final.total_marks } : {}),
    ...(Number.isFinite(final.item_count) ? { questions: final.item_count } : {}),
  };
}

export function assessmentSpecificationInstructions(spec: AssessmentSpecification | null): string {
  if (!spec) return '';
  const final = spec.specification.final_examination;
  const structure = final && Object.keys(final).length ? `Parsed final-examination structure (review unless confidence is high): ${JSON.stringify(final)}.` : '';
  return `Official ECZ assessment structure for ${spec.subject_name} (${spec.exam_code}), source ${spec.source_title}, PDF page ${spec.source_page ?? 'not recorded'}: ${spec.specification.overview || ''} ${(spec.specification.facts || []).slice(0, 14).join('; ')} ${structure} Scoring guidance: ${spec.specification.scoring_summary || 'Use outcome-linked rubrics.'} Use this only as structural guidance. Keep the teacher's chosen question count, marks and duration. Do not reproduce ECZ exemplar questions or call this an ECZ-issued paper. Source: ${spec.source_url}`;
}

export async function fetchAssessmentSpecification(subjectName: string, grade: string): Promise<AssessmentSpecification | null> {
  if (grade !== 'Form 4') return null;
  const names = aliases[subjectName] || [subjectName];
  const { supabase } = await import('@/integrations/supabase/client');
  const { data, error } = await (supabase as any).from('curriculum_assessment_specs')
    .select('id,subject_name,exam_code,source_url,source_title,source_page,specification')
    .in('subject_name', names).eq('level', 'O-Level').limit(1);
  if (error) throw error;
  return data?.[0] || null;
}
