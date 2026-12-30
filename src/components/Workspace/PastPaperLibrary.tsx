import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronRight, Download, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { drivePreviewUrl, paperSession } from '@/lib/paperLibrary';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const levels = ['Grade 12', 'Grade 9', 'Grade 7'];
type Paper = { id: string; title: string; subject: string; year: string; paper: string | null; external_url: string | null };
type Question = { id: string; paper_id: string; question_number: string; question: string; answer: string | null; topic: string | null; subtopic: string | null; page_start: number | null; topic_basis: string | null };
const questionColumns = 'id,paper_id,question_number,question,answer,topic,subtopic,page_start,topic_basis';

async function loadPapers(level: string) {
  const rows: Paper[] = [];
  for (;;) {
    const { data, error } = await supabase.from('past_papers').select('id,title,subject,year,paper,external_url').eq('grade', level).order('id').range(rows.length, rows.length + 999);
    if (error) throw error;
    rows.push(...(data as Paper[]));
    if (data.length < 1000) return rows;
  }
}

const pill = (active: boolean) => `rounded-full h-9 px-4 shrink-0 ${active ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground' : 'bg-card text-muted-foreground'}`;
const row = 'home-card w-full h-auto min-h-14 justify-between px-4 py-3 text-left whitespace-normal text-base font-medium';

export default function PastPaperLibrary() {
  const [params, setParams] = useSearchParams();
  const level = levels.includes(params.get('level') || '') ? params.get('level')! : levels[0];
  const subject = params.get('subject') || '';
  const mode = params.get('mode') === 'topical' ? 'topical' : 'yearly';
  const paperId = params.get('paper') || '';
  const tab = ['answers', 'explanations'].includes(params.get('tab') || '') ? params.get('tab')! : 'paper';
  const set = (changes: Record<string, string | null>) => setParams(previous => { const next = new URLSearchParams(previous); Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k))); return next; });

  const papers = useQuery({ queryKey: ['paper-library', level], queryFn: () => loadPapers(level) });
  const subjects = useMemo(() => [...new Set((papers.data ?? []).map(p => p.subject))].sort((a, b) => a.localeCompare(b)), [papers.data]);
  const subjectPapers = useMemo(() => (papers.data ?? []).filter(p => p.subject === subject).sort((a, b) => b.year.localeCompare(a.year) || a.title.localeCompare(b.title)), [papers.data, subject]);
  const paper = (papers.data ?? []).find(p => p.id === paperId);
  const ids = subjectPapers.map(p => p.id);
  const topical = useQuery({ queryKey: ['paper-library-topics', level, subject, ids.length], enabled: !!subject && mode === 'topical' && !paperId && ids.length > 0, queryFn: async () => { const { data, error } = await supabase.from('ecz_paper_questions').select(questionColumns).eq('review_status', 'reviewed').in('paper_id', ids).order('topic').order('id'); if (error) throw error; return data as Question[]; } });
  const answers = useQuery({ queryKey: ['paper-library-answers', paperId], enabled: !!paperId, queryFn: async () => { const { data, error } = await supabase.from('ecz_paper_questions').select(questionColumns).eq('review_status', 'reviewed').eq('paper_id', paperId).order('page_start').order('id'); if (error) throw error; return data as Question[]; } });

  if (papers.isLoading) return <p role="status" className="py-8 text-center text-muted-foreground">Loading library…</p>;
  if (papers.isError) return <div role="alert" className="py-8 text-center space-y-3"><p>Could not load the paper library.</p><Button variant="outline" onClick={() => papers.refetch()}>Retry</Button></div>;

  if (paper) {
    const preview = drivePreviewUrl(paper.external_url);
    const list = answers.data ?? [];
    const none = <p className="home-card p-5 text-sm text-muted-foreground">{answers.isLoading ? 'Loading…' : answers.isError ? 'Could not load answers for this paper.' : 'Answers for this paper have not been reviewed yet, so none are shown.'}</p>;
    return <section aria-label="Past paper" className="space-y-4">
      <div className="flex items-center gap-2"><Button variant="ghost" size="icon" aria-label="Back to papers" onClick={() => set({ paper: null, tab: null })}><ArrowLeft className="h-5 w-5" /></Button><h1 className="text-lg font-bold flex-1 min-w-0 break-words">{paper.title}</h1>{paper.external_url && <Button asChild variant="ghost" size="icon"><a href={paper.external_url} target="_blank" rel="noopener noreferrer" aria-label="Download paper"><Download className="h-5 w-5" /></a></Button>}</div>
      <div role="tablist" aria-label="Paper sections" className="flex gap-2 overflow-x-auto no-scrollbar">{[['paper', 'Question Paper'], ['answers', 'Answers'], ['explanations', 'Answer Explanations']].map(([id, label]) => <Button key={id} role="tab" aria-selected={tab === id} variant="outline" className={pill(tab === id)} onClick={() => set({ tab: id === 'paper' ? null : id })}>{label}</Button>)}</div>
      {tab === 'paper' ? (preview ? <iframe title={`${paper.title} question paper`} src={preview} className="w-full h-[75dvh] rounded-2xl border border-border bg-card" allow="autoplay" /> : <p className="home-card p-5 text-sm text-muted-foreground">This paper has no viewable file yet.</p>)
        : !list.length ? none
        : tab === 'answers' ? <ol className="home-card divide-y divide-border">{list.map(q => <li key={q.id} className="p-4 text-sm"><span className="font-semibold">{q.question_number}.</span> {q.answer || 'Answer not reviewed yet.'}</li>)}</ol>
        : <div className="space-y-3">{list.map(q => <article key={q.id} className="home-card p-4 space-y-2 text-sm"><h2 className="font-semibold">Question {q.question_number}{q.page_start ? ` · page ${q.page_start}` : ''}</h2><p className="whitespace-pre-wrap">{q.question}</p><p><span className="font-semibold">Answer: </span>{q.answer || 'Not reviewed yet.'}</p>{q.topic && <p className="text-muted-foreground">Topic: {q.topic}{q.subtopic ? ` · ${q.subtopic}` : ''}{q.topic_basis ? ` — ${q.topic_basis}` : ''}</p>}</article>)}</div>}
    </section>;
  }

  if (subject) {
    const topics = [...new Set((topical.data ?? []).map(q => q.topic || 'Other'))];
    return <section aria-label={`${subject} past papers`} className="space-y-4">
      <div className="flex items-center gap-2"><Button variant="ghost" size="icon" aria-label="Back to subjects" onClick={() => set({ subject: null, mode: null })}><ArrowLeft className="h-5 w-5" /></Button><h1 className="text-xl font-bold">{subject}</h1></div>
      <div role="tablist" aria-label="Browse by" className="flex gap-2">{[['yearly', 'Yearly'], ['topical', 'Topical']].map(([id, label]) => <Button key={id} role="tab" aria-selected={mode === id} variant="outline" className={pill(mode === id)} onClick={() => set({ mode: id === 'yearly' ? null : id })}>{label}</Button>)}</div>
      {mode === 'yearly' ? <div className="space-y-2">{subjectPapers.map(p => <Button key={p.id} variant="ghost" className={row} onClick={() => set({ paper: p.id })}><span><span className="block">{p.year}{paperSession(p.title)}</span>{p.paper && p.paper !== 'GCE' && <span className="block text-xs font-normal text-muted-foreground mt-0.5">{p.paper}</span>}</span><FileText className="h-5 w-5 text-muted-foreground shrink-0" /></Button>)}{!subjectPapers.length && <p className="text-sm text-muted-foreground">No papers for this subject yet.</p>}</div>
        : topical.isLoading ? <p role="status" className="text-muted-foreground">Loading topics…</p>
        : topical.isError ? <div role="alert" className="space-y-2"><p>Could not load topics.</p><Button variant="outline" onClick={() => topical.refetch()}>Retry</Button></div>
        : !topics.length ? <p className="home-card p-5 text-sm text-muted-foreground">No {subject} questions have been sorted by topic yet. Use Yearly to open full papers.</p>
        : <div className="space-y-3">{topics.map(t => <details key={t} className="home-card p-4"><summary className="cursor-pointer font-semibold">{t} <span className="text-muted-foreground font-normal">({topical.data!.filter(q => (q.topic || 'Other') === t).length})</span></summary><div className="mt-3 space-y-3">{topical.data!.filter(q => (q.topic || 'Other') === t).map(q => { const from = subjectPapers.find(p => p.id === q.paper_id); return <div key={q.id} className="text-sm border-t border-border pt-3"><p className="whitespace-pre-wrap">{q.question}</p><Button variant="link" className="h-auto p-0 mt-1" onClick={() => set({ paper: q.paper_id, tab: 'explanations' })}>{from ? `${from.year}${paperSession(from.title)}` : 'Paper'} · Question {q.question_number}</Button></div>; })}</div></details>)}</div>}
    </section>;
  }

  return <section aria-label="Past paper library" className="space-y-4">
    <h1 className="text-2xl font-bold">Library</h1>
    <div><label id="revision-level" className="text-xs text-muted-foreground">Revision level</label><Select value={level} onValueChange={v => set({ level: v === levels[0] ? null : v })}><SelectTrigger aria-labelledby="revision-level" className="h-12 rounded-xl text-base"><SelectValue /></SelectTrigger><SelectContent>{levels.map(l => <SelectItem key={l} value={l}>{l} (ECZ)</SelectItem>)}</SelectContent></Select></div>
    <div className="space-y-2">{subjects.map(s => <Button key={s} variant="ghost" className={row} onClick={() => set({ subject: s })}>{s}<ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" /></Button>)}</div>
    {!subjects.length && <p className="home-card p-5 text-sm text-muted-foreground">{level} papers have not been added yet. Grade 12 is available now.</p>}
  </section>;
}
