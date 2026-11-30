import { useMemo, useRef, useState } from 'react';
import { Upload, Save, Printer, Loader2, Download } from 'lucide-react';
import Papa from 'papaparse';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createNote } from '@/lib/notesWorkspace';
import { parseMarks, analyzeMarks, reviewPhotoMarks, type MarkRow } from '@/lib/resultsAnalysis';
import { toast } from 'sonner';
import { printWorkspaceElement } from '@/lib/printWorkspace';

const columns = 'name,sex,subject,mark,maximum';
export default function ResultsAnalysis() {
  const reportRef = useRef<HTMLElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [raw, setRaw] = useState(columns + '\n');
  const [rows, setRows] = useState<MarkRow[]>([]);
  const [passMark, setPassMark] = useState('50');
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [importReview, setImportReview] = useState('');
  const results = useMemo(() => analyzeMarks(rows, Number(passMark)), [rows, passMark]);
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
        }
        finally { await worker.terminate(); }
      } else { setRaw(await file.text()); }
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Import failed'); }
    finally { setBusy(false); }
  };
  const analyze = () => {
    if (!Number.isFinite(Number(passMark)) || Number(passMark) < 0 || Number(passMark) > 100) { toast.error('Set a pass mark between 0 and 100.'); return; }
    try { setRows(parseMarks(raw)); setSaved(false); setReport(null); } catch (e) { toast.error(e instanceof Error ? e.message : 'Check your marks'); }
  };
  const save = async () => {
    setBusy(true);
    try { await createNote({ title: 'Results analysis', content: `Pass threshold: ${passMark}% (school setting, not an official ECZ grading scale)\n\n${Papa.unparse(results.ranked)}\n\nAverage: ${results.average.toFixed(1)}%\nPass rate: ${results.passRate.toFixed(1)}%`, tags: ['workspace-document','results'] }); setSaved(true); toast.success('Results saved to your private workspace'); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'Save failed'); }
    finally { setBusy(false); }
  };
  const exportCsv = () => { const url = URL.createObjectURL(new Blob([Papa.unparse(results.ranked)], { type: 'text/csv' })); const a = document.createElement('a'); a.href = url; a.download = 'results.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  return <div className="space-y-5">
    <h2 className="text-xl font-semibold">Results analysis</h2>
    {importReview && <p role="status" className="text-sm text-muted-foreground">{importReview}</p>}
    <div className="flex flex-wrap items-center gap-3 print:hidden"><Label className="flex items-center gap-2"><Upload className="h-4 w-4" /><span>Excel, CSV or photo</span><Input aria-label="Import marks" className="max-w-64" type="file" accept=".xlsx,.csv,.txt,image/*" disabled={busy} onChange={e => loadFile(e.target.files?.[0])} /></Label>{busy && <Loader2 className="h-4 w-4 animate-spin" />}</div>
    <div className="space-y-2 print:hidden"><Label htmlFor="marks-text">Marks · name, sex, subject, mark, maximum</Label><Textarea id="marks-text" rows={7} value={raw} onChange={e => setRaw(e.target.value)} /><div className="flex items-end gap-3"><div className="space-y-2"><Label htmlFor="pass-threshold">School pass mark (%)</Label><Input id="pass-threshold" type="number" min={0} max={100} value={passMark} onChange={e => setPassMark(e.target.value)} className="w-28" /></div><Button disabled={busy} onClick={analyze}>Analyse marks</Button></div></div>
    <p className="text-xs text-muted-foreground">School-defined pass threshold. Official ECZ grade bands are not inferred; imports remain private until you explicitly share them.</p>
    {!!rows.length && <>
      <div className="grid grid-cols-3 gap-3 border-y border-border py-4">{[{label:'Entries',value:rows.length},{label:'Average',value:`${results.average.toFixed(1)}%`},{label:'Pass rate',value:`${results.passRate.toFixed(1)}%`}].map(s => <div key={s.label}><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-xl font-semibold">{s.value}</p></div>)}</div>
      <div className="flex flex-wrap gap-2 print:hidden"><Button disabled={busy || saved} onClick={save}><Save className="mr-2 h-4 w-4" />{saved ? 'Saved' : 'Save results'}</Button><Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" />CSV</Button><Button variant="outline" onClick={() => printWorkspaceElement(resultsRef.current)}><Printer className="mr-2 h-4 w-4" />Print / PDF</Button></div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border text-left">{['Rank','Learner','Subject','Mark','Result','Report'].map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{results.ranked.map((r,i)=><tr key={i} className="border-b border-border"><td className="p-2">{r.rank}</td><td className="p-2">{r.name}</td><td className="p-2">{r.subject}</td><td className="p-2">{r.percent.toFixed(1)}%</td><td className="p-2">{r.passed?'Pass':'Below threshold'}</td><td className="p-2"><Button size="sm" variant="ghost" onClick={()=>setReport(r.name)}>Report card</Button></td></tr>)}</tbody></table></div>
      <div className="grid gap-5 sm:grid-cols-2">{[{title:'By sex',groups:results.bySex},{title:'By subject',groups:results.bySubject}].map(group=><section key={group.title}><h3 className="font-semibold mb-2">{group.title}</h3>{group.groups.map(g=><p className="text-sm py-2 border-b border-border" key={g.name}>{g.name} · {g.count} entries · {g.average.toFixed(1)}% average · {g.passRate.toFixed(1)}% pass</p>)}</section>)}</div>
      {report && <><Button variant="outline" onClick={() => printWorkspaceElement(reportRef.current)}><Printer className="h-4 w-4" />Print report / PDF</Button><section ref={reportRef} className="border-t border-border pt-5 workspace-paper"><h3 className="text-xl font-semibold">{report} · Report card</h3><p className="text-sm text-muted-foreground mb-4">School pass threshold: {passMark}%</p>{results.ranked.filter(r=>r.name===report).map((r,i)=><p key={i} className="py-2 border-b border-border">{r.subject}: {r.mark}/{r.maximum} · {r.percent.toFixed(1)}% · {r.passed?'Pass':'Below threshold'}</p>)}</section></>}
      <div ref={resultsRef} hidden><h1>Results analysis</h1><p>School pass threshold: {passMark}% · Average: {results.average.toFixed(1)}% · Pass rate: {results.passRate.toFixed(1)}%</p><table><thead><tr>{['Rank','Learner','Subject','Mark','Result'].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>{results.ranked.map((row,index)=><tr key={index}><td>{row.rank}</td><td>{row.name}</td><td>{row.subject}</td><td>{row.mark}/{row.maximum} ({row.percent.toFixed(1)}%)</td><td>{row.passed?'Pass':'Below threshold'}</td></tr>)}</tbody></table></div>
    </>}
  </div>;
}