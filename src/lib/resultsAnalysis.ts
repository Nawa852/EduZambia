import Papa from 'papaparse';

export interface MarkRow { name: string; sex: string; subject: string; mark: number; maximum: number; }
export function parseMarks(text: string): MarkRow[] {
  const parsed = Papa.parse<Record<string, string>>(text.trim(), { header: true, skipEmptyLines: true, transformHeader: h => h.trim().toLowerCase() });
  if (parsed.errors.length) throw new Error('Some rows could not be read. Check the columns and separators.');
  const rows = parsed.data.map((r, index) => {
    const name = (r.name || r.student || '').trim();
    const markText = r.mark ?? r.score;
    const mark = Number(markText);
    const maximum = r.maximum?.trim() ? Number(r.maximum) : 100;
    if (!name || !markText?.trim() || !Number.isFinite(mark) || !Number.isFinite(maximum) || maximum <= 0 || mark < 0 || mark > maximum) throw new Error(`Row ${index + 2}: use a name and a mark between 0 and the maximum.`);
    return { name, sex: (r.sex || '').trim(), subject: (r.subject || 'General').trim(), mark, maximum };
  });
  if (!rows.length) throw new Error('No marks found.');
  return rows;
}
export function analyzeMarks(rows: MarkRow[], passMark: number) {
  const sorted = rows.map(row => ({ ...row, percent: row.mark / row.maximum * 100 })).sort((a, b) => b.percent - a.percent);
  const ranked = sorted.map((r, i) => ({ ...r, rank: sorted.findIndex(x => x.percent === r.percent) + 1, passed: r.percent >= passMark }));
  const average = ranked.length ? ranked.reduce((sum, r) => sum + r.percent, 0) / ranked.length : 0;
  const passRate = ranked.length ? ranked.filter(r => r.passed).length / ranked.length * 100 : 0;
  const groups = (key: 'sex' | 'subject') => [...new Set(ranked.map(r => r[key] || 'Unspecified'))].map(name => { const members = ranked.filter(r => (r[key] || 'Unspecified') === name); return { name, count: members.length, average: members.reduce((sum, r) => sum + r.percent, 0) / members.length, passRate: members.filter(r => r.passed).length / members.length * 100 }; });
  return { ranked, average, passRate, bySex: groups('sex'), bySubject: groups('subject') };
}