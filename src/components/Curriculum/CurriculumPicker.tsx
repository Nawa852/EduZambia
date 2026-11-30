import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  listSubjects, listTopics, listCompetences, gradeLabel,
  type CurriculumSubject, type CurriculumTopic, type CurriculumCompetence,
} from '@/lib/curriculum';

export interface CurriculumSelection {
  grade: string;
  subject: CurriculumSubject | null;
  topic: CurriculumTopic | null;
  competence: CurriculumCompetence | null;
  topics: CurriculumTopic[];
  competences: CurriculumCompetence[];
}

interface Props {
  onChange: (s: CurriculumSelection) => void;
  /** Stop at topic level (e.g. schemes of work). */
  depth?: 'topic' | 'competence';
  className?: string;
  framework?: 'CBC' | 'OBC' | '';
}

/** Cascading curriculum selection with explicit verification status. */
export const CurriculumPicker: React.FC<Props> = ({ onChange, depth = 'competence', className, framework = '' }) => {
  const [subjects, setSubjects] = useState<CurriculumSubject[]>([]);
  const [grade, setGrade] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [topics, setTopics] = useState<CurriculumTopic[]>([]);
  const [topicId, setTopicId] = useState('');
  const [competences, setCompetences] = useState<CurriculumCompetence[]>([]);
  const [competenceId, setCompetenceId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let current = true;
    setLoading(true);setError(false);
    listSubjects({verifiedOnly:true}).then(rows => {if(current)setSubjects(rows);}).catch(() => {if(current)setError(true);}).finally(() => {if(current)setLoading(false);});
    return () => {current=false;};
  }, [retry]);

  const filteredSubjects=subjects.filter(subject=>!framework || subject.framework.toUpperCase().includes(framework==='OBC'?'ECZ_2013':'CBC_2023'));
  const grades = useMemo(() => Array.from(new Set(filteredSubjects.map((s) => s.grade))), [subjects,framework]);
  const gradeSubjects = filteredSubjects.filter((s) => s.grade === grade).sort((a,b) => Number(b.verification_status === 'syllabus_verified') - Number(a.verification_status === 'syllabus_verified'));
  const subject = subjects.find((s) => s.id === subjectId) ?? null;
  const topic = topics.find((t) => t.id === topicId) ?? null;
  const competence = competences.find((c) => c.id === competenceId) ?? null;

  useEffect(() => {
    let current = true;
    setTopics([]); setTopicId(''); setCompetences([]); setCompetenceId('');
    if (!subjectId) return;
    listTopics(subjectId).then(async (t) => {
      if (!current) return;
      setTopics(t);
      const comps = await listCompetences(t.map((x) => x.id));
      if(current)setCompetences(comps);
    }).catch(() => {if(current)setError(true);});
    return () => {current=false;};
  }, [subjectId]);

  useEffect(() => {
    onChange({ grade, subject, topic, competence, topics, competences });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade, subjectId, topicId, competenceId, topics, competences]);

  const topicComps = competences.filter((c) => c.topic_id === topicId);

  return (
    <div className={`flex flex-wrap gap-3 max-w-full ${className ?? ''}`}>
      {loading && <span role="status" className="w-full flex gap-2 items-center text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading curricula…</span>}
      {error && <div role="alert" className="w-full flex flex-wrap gap-2 items-center text-sm"><span>Could not load curriculum data.</span><Button variant="outline" size="sm" onClick={() => {setSubjectId('');setRetry(value => value+1);}}>Retry</Button></div>}
      {!loading && !error && !filteredSubjects.length && <p className="w-full text-sm text-muted-foreground">No source-checked syllabus is available for this framework yet. Use your own verified syllabus excerpt below.</p>}
      <Select value={grade} onValueChange={(v) => { setGrade(v); setSubjectId(''); }}>
        <SelectTrigger aria-label="Grade or form" className="h-11 w-full sm:w-40 max-w-full rounded-lg"><SelectValue placeholder="Grade or form" /></SelectTrigger>
        <SelectContent>{grades.map((g) => <SelectItem key={g} value={g}>{gradeLabel(g)}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={subjectId} onValueChange={setSubjectId} disabled={!grade}>
        <SelectTrigger aria-label="Subject" className="h-11 w-full sm:w-52 max-w-full rounded-lg"><SelectValue placeholder="Subject" /></SelectTrigger>
        <SelectContent>{gradeSubjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={topicId} onValueChange={(v) => { setTopicId(v); setCompetenceId(''); }} disabled={!topics.length}>
          <SelectTrigger aria-label="Topic" className="h-11 w-full max-w-full rounded-lg"><SelectValue placeholder={subjectId && !topics.length ? 'No topics yet' : 'Topic'} /></SelectTrigger>
          <SelectContent>{topics.map((t) => <SelectItem key={t.id} value={t.id}>{t.code ? `${t.code} ` : ''}{t.title}</SelectItem>)}</SelectContent>
        </Select>
      {depth === 'competence' && topicComps.length > 0 && (
        <Select value={competenceId} onValueChange={setCompetenceId} disabled={!topicComps.length}>
          <SelectTrigger aria-label="Specific competence" className="h-11 w-full max-w-full rounded-lg"><SelectValue placeholder="Specific competence" /></SelectTrigger>
          <SelectContent>{topicComps.map((c) => <SelectItem key={c.id} value={c.id}>{c.code} · {c.title}</SelectItem>)}</SelectContent>
        </Select>
      )}
      {subject && <p className="w-full text-xs text-muted-foreground">{subject.verification_status === 'syllabus_verified' ? 'Topic scope source-checked · review generated drafts' : 'Draft curriculum · awaiting syllabus verification'}{subject.syllabus_url && <> · <a className="text-primary underline" href={`${subject.syllabus_url}${topic?.source_page ? `#page=${topic.source_page}` : ''}`} target="_blank" rel="noreferrer">{topic?.source_page ? `Source · PDF page ${topic.source_page}` : 'Syllabus source'}</a></>}</p>}
      {topic && !!topic.objectives?.length && <ul className="w-full list-disc pl-5 space-y-1 text-xs text-muted-foreground">{topic.objectives.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>}
    </div>
  );
};

export default CurriculumPicker;
