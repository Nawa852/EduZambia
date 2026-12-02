import { useEffect, useMemo, useState } from 'react';
import { BookOpenCheck, ChevronRight, ExternalLink, Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { listSubjects, listTopics, gradeLabel, sortCurriculumGrades, type CurriculumSubject, type CurriculumTopic } from '@/lib/curriculum';

export default function TeacherSyllabus({ onContinue }: { onContinue: (kind: string, source: string) => void }) {
  const [subjects, setSubjects] = useState<CurriculumSubject[]>([]);
  const [topics, setTopics] = useState<CurriculumTopic[]>([]);
  const [selected, setSelected] = useState<CurriculumSubject | null>(null);
  const [query, setQuery] = useState('');
  const [grade, setGrade] = useState('all');
  const [framework, setFramework] = useState('CBC_2023');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = async () => {
    setLoading(true); setError(false);
    try { setSubjects(await listSubjects({ verifiedOnly: true })); }
    catch { setError(true); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const open = async (subject: CurriculumSubject) => {
    setSelected(subject); setLoading(true); setError(false);
    try { setTopics(await listTopics(subject.id)); }
    catch { setError(true); setTopics([]); }
    finally { setLoading(false); }
  };

  const grades = useMemo(() => sortCurriculumGrades(Array.from(new Set(subjects.filter(subject => !framework || subject.framework === framework).map(subject => subject.grade)))), [subjects, framework]);
  const visible = useMemo(() => subjects.filter(subject => {
    const matchesFramework = !framework || subject.framework === framework;
    const matchesGrade = grade === 'all' || subject.grade === grade;
    const matchesQuery = `${subject.name} ${gradeLabel(subject.grade)} ${subject.code}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesFramework && matchesGrade && matchesQuery;
  }), [subjects, framework, grade, query]);
  const sourceCount = new Set(subjects.map(subject => subject.syllabus_url).filter(Boolean)).size;
  const source = selected ? `${selected.name} · ${gradeLabel(selected.grade)} · ${selected.framework}\nSource: ${selected.syllabus_url || 'Not provided'}\nVerification: ${selected.verification_status}\n\n${topics.map(topic => `${topic.code || ''} ${topic.title}\n${topic.objectives?.join('\n') || ''}\nPDF page: ${topic.source_page || 'Not recorded'}`).join('\n\n')}` : '';

  return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="text-xl font-semibold">{selected ? `${selected.name} · ${gradeLabel(selected.grade)}` : 'Verified syllabus library'}</h2><p className="mt-1 text-sm text-muted-foreground">{selected ? `${topics.length} source-checked topics` : `${sourceCount} official CDC documents · ${subjects.length} grade and subject guides`}</p></div>
      {selected && <Button variant="ghost" onClick={() => { setSelected(null); setTopics([]); setError(false); }}>All syllabuses</Button>}
    </div>
    {selected && <div className="flex flex-wrap gap-2">
      {selected.syllabus_url && <Button variant="outline" asChild><a href={selected.syllabus_url} target="_blank" rel="noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Official source</a></Button>}
      <Button disabled={!topics.length} onClick={() => onContinue('content-map', source)}>Content Map</Button>
      <Button variant="outline" disabled={!topics.length} onClick={() => onContinue('analysis-grid', source)}>Analysis Grid</Button>
    </div>}
    {loading ? <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" role="status" />Loading verified syllabus…</div> : error ? <div role="alert" className="space-y-3"><p>Could not load the syllabus.</p><Button onClick={() => selected ? void open(selected) : void load()}>Retry</Button></div> : selected ? <>
      <p className="rounded-xl bg-accent/60 p-3 text-sm text-muted-foreground">Topic scope checked against the linked CDC document. Generated lessons and papers remain reviewable drafts.</p>
      <div className="divide-y divide-border">{topics.map(topic => <section key={topic.id} className="py-4">
        <div className="flex items-start justify-between gap-3"><h3 className="font-semibold">{topic.code} {topic.title}</h3>{topic.source_page && <span className="shrink-0 text-xs text-muted-foreground">PDF p. {topic.source_page}</span>}</div>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{topic.objectives?.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
      </section>)}</div>
    </> : <>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Search syllabus" className="pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search a subject or code" /></div>
        <select aria-label="Syllabus curriculum" value={framework} onChange={event => { setFramework(event.target.value); setGrade('all'); }} className="h-10 rounded-md border border-border bg-background px-3 text-sm"><option value="CBC_2023">New curriculum</option><option value="ECZ_2013">2013 curriculum</option><option value="">All curricula</option></select>
        <select aria-label="Syllabus grade" value={grade} onChange={event => setGrade(event.target.value)} className="h-10 rounded-md border border-border bg-background px-3 text-sm"><option value="all">All grades & forms</option>{grades.map(value => <option key={value} value={value}>{gradeLabel(value)}</option>)}</select>
      </div>
      <p className="text-xs text-muted-foreground">{visible.length} {visible.length === 1 ? 'guide' : 'guides'} · only source-checked syllabuses appear here</p>
      <div className="divide-y divide-border">{visible.map(subject => <Button key={subject.id} variant="ghost" className="h-auto w-full flex-col items-start gap-1 whitespace-normal px-0 py-4 text-left sm:flex-row sm:items-center sm:justify-between" onClick={() => void open(subject)}>
        <span className="flex items-start gap-3"><BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span><span className="block font-medium">{subject.name}</span><span className="mt-1 block text-xs text-muted-foreground">{gradeLabel(subject.grade)} · {subject.code}</span></span></span><ChevronRight className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
      </Button>)}</div>
      {!visible.length && <div className="rounded-xl border border-dashed border-border p-8 text-center"><p className="font-medium">No verified syllabus matches</p><p className="mt-1 text-sm text-muted-foreground">Try another grade, curriculum or subject name.</p></div>}
    </>}
  </div>;
}
