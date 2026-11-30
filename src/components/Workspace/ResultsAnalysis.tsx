import { useMemo, useRef, useState } from 'react';
import { Upload, Save, Printer, Loader2, Download } from 'lucide-react';
import Papa from 'papaparse';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createNote } from '@/lib/notesWorkspace';
import { parseMarks, analyzeMarks, reviewPhotoMarks, learnerReport, type MarkRow } from '@/lib/resultsAnalysis';
import { toast } from 'sonner';
import { printWorkspaceElement } from '@/lib/printWorkspace';
import { useProfile } from '@/hooks/useProfile';

const columns = 'name,sex,subject,mark,maximum';

export default function ResultsAnalysis() {
  const { profile } = useProfile();
  const reportRef = useRef<HTMLElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [raw, setRaw] = useState(columns + '\n');
  const [rows, setRows] = useState<MarkRow[]>([]);
  const [passMark, setPassMark] = useState('50');
  const [assessmentTitle, setAssessmentTitle] = useState('End-of-term assessment');
  const [className, setClassName] = useState('');
  const [term, setTerm] = useState('1');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [importReview, setImportReview] = useState('');
  const [teacherComment, setTeacherComment] = useState('');
  const results = useMemo(() => analyzeMarks(rows, Number(passMark)), [rows, passMark]);
  const activeReport = useMemo(() => report ? learnerReport(rows, report, Number(passMark)) : null, [rows, report, passMark]);

  const loadFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setImportReview('');
    try {
      if (file.name.toLowerCase().endsWith('.xlsx')) {
        const { Workbook } = await import('exceljs');
        const book = new Workbook();
        await book.xlsx.load(await file.arrayBuffer());
        const sheet = book.worksheets[0];
        if (!sheet) throw new Error('This workbook has no worksheets.');
        const data: string[][] = [];
        sheet.eachRow(row => { const cells: string[] = []; row.eachCell({ includeEmpty: true }, cell => { cells.push(cell.text); }); data.push(cells); });
        setRaw(Papa.unparse(data));
      } else if (file.type.startsWith('image/')) {
        const { createWorker } = await import('tesseract.js');
        const worker = await createWorker('eng');
        try {
          const { data } = await worker.recognize(file);
          try { setRaw(reviewPhotoMarks(data.text)); setImportReview('Photo extracted. Review every name, column and mark before analysis.'); }
          catch (error) { setRaw(data.text); setImportReview(error instanceof Error ? error.message : 'Review the extracted photo text before analysis.'); }
        } finally { await worker.terminate(); }
      } else { setRaw(await file.text()); }
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Import failed'); }
    finally { setBusy(false); }
  };

  const analyze = () => {
    if (!Number.isFinite(Number(passMark)) || Number(passMark) < 0 || Number(passMark) > 100) { toast.error('Set a pass mark between 0 and 100.'); return; }
    try { setRows(parseMarks(raw)); setSaved(false); setReport(null); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Check your marks'); }
  };

  const save = async () => {
    setBusy(true);
    try {
      const content = [
        `# ${assessmentTitle}`, `${profile?.school || 'School not set'} · ${className || 'Class not set'} · Term ${term}, ${year}`,
        `Teacher: ${profile?.full_name || 'Not set'} · TS No: ${profile?.ts_number || 'Not set'}`,
        `Pass threshold: ${passMark}% (school setting, not an official ECZ grading scale)`,
        Papa.unparse(results.ranked), `Average: ${results.average.toFixed(1)}%`, `Pass rate: ${results.passRate.toFixed(1)}%`,
      ].join('\n\n');
      await createNote({ title: `${assessmentTitle} · ${className || 'Results'}`, content, tags: ['workspace-document', 'results'] });
      setSaved(true);
      toast.success('Results saved to your private workspace');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Save failed'); }
    finally { setBusy(false); }
  };

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([Papa.unparse(results.ranked)], { type: 'text/csv' }));
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'results.csv'; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <div className="space-y-5">
    <div><h2 className="text-xl font-semibold">Exam results & report cards</h2><p className="text-sm text-muted-foreground mt-1">Enter or import the marks awarded from your marking key.</p></div>
    <div className="grid gap-3 sm:grid-cols-2 print:hidden">
      <Label className="space-y-2">Assessment title<Input aria-label="Assessment title" value={assessmentTitle} onChange={event => setAssessmentTitle(event.target.value)} /></Label>
      <Label className="space-y-2">Class / stream<Input aria-label="Results class" value={className} onChange={event => setClassName(event.target.value)} placeholder="e.g. 12A" /></Label>
      <Label className="space-y-2">Term<Input aria-label="Results term" value={term} onChange={event => setTerm(event.target.value)} /></Label>
      <Label className="space-y-2">Year<Input aria-label="Results year" type="number" value={year} onChange={event => setYear(event.target.value)} /></Label>
    </div>
    {importReview && <p role="status" className="text-sm text-muted-foreground">{importReview}</p>}
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <Label className="flex items-center gap-2"><Upload className="h-4 w-4" /><span>Excel, CSV or photo</span><Input aria-label="Import marks" className="max-w-64" type="file" accept=".xlsx,.csv,.txt,image/*" disabled={busy} onChange={event => loadFile(event.target.files?.[0])} /></Label>
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
    </div>
    <div className="space-y-2 print:hidden">
      <Label htmlFor="marks-text">Marks · name, sex, subject, mark, maximum</Label>
      <Textarea id="marks-text" rows={7} value={raw} onChange={event => setRaw(event.target.value)} />
      <div className="flex items-end gap-3"><div className="space-y-2"><Label htmlFor="pass-threshold">School pass mark (%)</Label><Input id="pass-threshold" type="number" min={0} max={100} value={passMark} onChange={event => setPassMark(event.target.value)} className="w-28" /></div><Button disabled={busy} onClick={analyze}>Analyse marks</Button></div>
    </div>
    <p className="text-xs text-muted-foreground">School-defined pass threshold. Official ECZ grade bands are not inferred; imports remain private until you explicitly share them.</p>
    {!!rows.length && <>
      <div className="grid grid-cols-3 gap-3 border-y border-border py-4">
        {[{ label: 'Entries', value: rows.length }, { label: 'Average', value: `${results.average.toFixed(1)}%` }, { label: 'Pass rate', value: `${results.passRate.toFixed(1)}%` }].map(stat => <div key={stat.label}><p className="text-xs text-muted-foreground">{stat.label}</p><p className="text-xl font-semibold">{stat.value}</p></div>)}
      </div>
      <div className="flex flex-wrap gap-2 print:hidden"><Button disabled={busy || saved} onClick={save}><Save className="mr-2 h-4 w-4" />{saved ? 'Saved' : 'Save results'}</Button><Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" />CSV</Button><Button variant="outline" onClick={() => printWorkspaceElement(resultsRef.current)}><Printer className="mr-2 h-4 w-4" />Print analysis / PDF</Button></div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border text-left">{['Rank', 'Learner', 'Subject', 'Mark', 'Result', 'Report'].map(header => <th key={header} className="p-2">{header}</th>)}</tr></thead><tbody>{results.ranked.map((row, index) => <tr key={`${row.name}-${row.subject}-${index}`} className="border-b border-border"><td className="p-2">{row.rank}</td><td className="p-2">{row.name}</td><td className="p-2">{row.subject}</td><td className="p-2">{row.percent.toFixed(1)}%</td><td className="p-2">{row.passed ? 'Pass' : 'Below threshold'}</td><td className="p-2"><Button size="sm" variant="ghost" onClick={() => setReport(row.name)}>Report card</Button></td></tr>)}</tbody></table></div>
      <div className="grid gap-5 sm:grid-cols-2">{[{ title: 'By sex', groups: results.bySex }, { title: 'By subject', groups: results.bySubject }].map(group => <section key={group.title}><h3 className="font-semibold mb-2">{group.title}</h3>{group.groups.map(item => <p className="text-sm py-2 border-b border-border" key={item.name}>{item.name} · {item.count} entries · {item.average.toFixed(1)}% average · {item.passRate.toFixed(1)}% pass</p>)}</section>)}</div>
      {activeReport && <div className="space-y-4 border-t border-border pt-5">
        <div className="flex flex-wrap items-end gap-3 print:hidden">
          <Label className="min-w-56 flex-1 space-y-2">Teacher’s comment<Input value={teacherComment} onChange={event => setTeacherComment(event.target.value)} placeholder="Optional remark for this report" /></Label>
          <Button variant="outline" onClick={() => printWorkspaceElement(reportRef.current)}><Printer className="mr-2 h-4 w-4" />Print report / PDF</Button>
        </div>
        <section ref={reportRef} aria-label="Learner report card" className="workspace-paper overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-card">
          <header className="bg-primary px-5 py-6 text-primary-foreground sm:px-8">
            <p className="text-xs font-medium uppercase tracking-widest opacity-80">Republic of Zambia · Ministry of Education</p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-xl font-bold uppercase">{profile?.school || 'School not configured'}</h3><p className="mt-1 text-sm opacity-85">{assessmentTitle} · Term {term}, {year}</p></div><span className="rounded-full border border-current/30 px-3 py-1 text-xs font-semibold uppercase tracking-wide">Learner report</span></div>
          </header>
          <div className="space-y-6 p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-5"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Learner</p><h4 className="mt-1 text-2xl font-bold">{activeReport.name}</h4><p className="mt-1 text-sm text-muted-foreground">Class {className || '—'} · Teacher {profile?.full_name || '—'}{profile?.ts_number ? ` · TS ${profile.ts_number}` : ''}</p></div><div className="rounded-xl bg-muted px-5 py-3 text-right"><p className="text-xs text-muted-foreground">Overall result</p><p className="text-2xl font-bold">{activeReport.percent.toFixed(1)}%</p><p className="text-xs font-medium">{activeReport.passed ? 'Pass' : 'Below threshold'}</p></div></div>
            <div><table className="w-full table-fixed border-collapse text-xs sm:text-sm"><colgroup><col className="w-[38%]" /><col className="w-[18%]" /><col className="w-[22%]" /><col className="w-[22%]" /></colgroup><thead><tr className="border-y border-border bg-muted/50 text-left">{['Subject', 'Mark', '%', 'Result'].map(label => <th key={label} className="break-words p-2 sm:p-3">{label}</th>)}</tr></thead><tbody>{activeReport.subjects.map((row, index) => <tr key={`${row.subject}-${index}`} className="border-b border-border"><td className="break-words p-2 font-medium sm:p-3">{row.subject}</td><td className="whitespace-nowrap p-2 sm:p-3">{row.mark}/{row.maximum}</td><td className="break-words p-2 sm:p-3">{row.percent.toFixed(1)}%</td><td className="break-words p-2 sm:p-3">{row.passed ? 'Pass' : 'Below threshold'}</td></tr>)}<tr className="border-b-2 border-foreground/30 bg-muted/30 font-semibold"><td className="break-words p-2 sm:p-3">Overall</td><td className="whitespace-nowrap p-2 sm:p-3">{activeReport.mark}/{activeReport.maximum}</td><td className="break-words p-2 sm:p-3">{activeReport.percent.toFixed(1)}%</td><td className="break-words p-2 sm:p-3">{activeReport.passed ? 'Pass' : 'Below threshold'}</td></tr></tbody></table></div>
            {teacherComment.trim() && <div className="rounded-xl border border-border p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Class teacher’s comment</p><p className="mt-2 whitespace-pre-wrap text-sm">{teacherComment}</p></div>}
            <p className="text-xs text-muted-foreground">Result uses the school-defined {passMark}% threshold. This is not an official ECZ grade or certificate.</p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 pt-5 text-sm"><p>Class teacher: ____________________</p><p>Date: ____________________</p><p>Head teacher: ____________________</p><p>Signature: ____________________</p></div>
          </div>
        </section>
      </div>}
      <div ref={resultsRef} hidden><h1>{assessmentTitle} · Results analysis</h1><p>{profile?.school || 'School not configured'} · {className || 'Class not set'} · Term {term}, {year}</p><p>School pass threshold: {passMark}% · Average: {results.average.toFixed(1)}% · Pass rate: {results.passRate.toFixed(1)}%</p><table><thead><tr>{['Rank', 'Learner', 'Subject', 'Mark', 'Result'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{results.ranked.map((row, index) => <tr key={index}><td>{row.rank}</td><td>{row.name}</td><td>{row.subject}</td><td>{row.mark}/{row.maximum} ({row.percent.toFixed(1)}%)</td><td>{row.passed ? 'Pass' : 'Below threshold'}</td></tr>)}</tbody></table></div>
    </>}
  </div>;
}
