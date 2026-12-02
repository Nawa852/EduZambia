/** "12" -> "Grade 12"; "Form 3" stays. */
export const gradeLabel = (grade: string) => (/^\d+$/.test(grade) ? `Grade ${grade}` : grade);

/** ECE → primary grades → secondary forms, with numeric ordering inside each level. */
export function curriculumGradeRank(grade: string): [number, number, string] {
  const normalized = grade.trim().toLowerCase();
  if (normalized.includes('ece') || normalized.includes('early')) return [0, Number(normalized.match(/\d+/)?.[0] || 0), grade];
  if (normalized.startsWith('form')) return [2, Number(normalized.match(/\d+/)?.[0] || 0), grade];
  if (/^\d+$/.test(normalized)) return [1, Number(normalized), grade];
  return [3, Number(normalized.match(/\d+/)?.[0] || 0), grade];
}

export function sortCurriculumGrades(grades: string[]): string[] {
  return [...grades].sort((a, b) => {
    const left = curriculumGradeRank(a); const right = curriculumGradeRank(b);
    return left[0] - right[0] || left[1] - right[1] || left[2].localeCompare(right[2]);
  });
}

export function sortCurriculumSubjects<T extends { grade: string; name: string; code: string }>(subjects: T[]): T[] {
  return [...subjects].sort((a, b) => {
    const left = curriculumGradeRank(a.grade); const right = curriculumGradeRank(b.grade);
    return left[0] - right[0] || left[1] - right[1] || a.name.localeCompare(b.name) || a.code.localeCompare(b.code);
  });
}
