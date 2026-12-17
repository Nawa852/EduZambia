/** Average of score/max as a whole percentage; null when nothing is graded. */
export function averagePercent(rows: { score: number | null; max: number | null }[]): number | null {
  const valid = rows.filter(r => typeof r.score === 'number' && (r.max ?? 0) > 0);
  if (!valid.length) return null;
  return Math.round(valid.reduce((sum, r) => sum + (r.score as number) / (r.max as number), 0) / valid.length * 100);
}

export function greetingFor(hour: number): string {
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

export function formatFocus(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

