import React, { useEffect, useRef, useState } from 'react';
import { Download, ListOrdered, Loader2, Printer, Save, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, TableLayoutType, PageBreak,
} from 'docx';
import { saveAs } from 'file-saver';
import { CurriculumPicker, type CurriculumSelection } from '@/components/Curriculum/CurriculumPicker';
import { gradeLabel } from '@/lib/curriculum';
import { supabase } from '@/integrations/supabase/client';
import { parseSchemeDraft } from '@/lib/teacherDrafts';
import { useSchool } from '@/hooks/useSchool';
import { DocumentFlow } from '@/components/Teacher/DocumentFlow';
import TeacherWizardProgress from '@/components/Teacher/TeacherWizardProgress';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { invokeLessonGenerator } from '@/lib/lessonGeneration';
import { createNote } from '@/lib/notesWorkspace';
import { groundSchemeWeek } from '@/lib/curriculumGrounding';
import { manualTeacherSource, sourceText, type TeacherSource } from '@/lib/teacherWorkspace';
import { printWorkspaceElement } from '@/lib/printWorkspace';
import { useProfile } from '@/hooks/useProfile';
import {
  autoSchemePlans, emptySchemePlans, schemePlanReady, schemePlanSelection,
  type SchemeWeekKind, type SchemeWeekPlan,
} from '@/lib/schemePlanning';

interface Week {
  wk: number;
  topic: string;
  subTopic: string;
  specificOutcomes: string;
  content: string;
  skills: string;
  values: string;
  methods: string;
  materials: string;
  references: string;
}

interface SchemeOfWork {
  subject: string;
  term: string;
  year: string;
  tsNo: string;
  grade: string;
  department: string;
  district: string;
  weeks: Week[];
}

const COLS: { key: keyof Week; label: string; width: string }[] = [
  { key: 'wk', label: 'WEEK', width: 'w-[4%]' },
  { key: 'topic', label: 'TOPIC', width: 'w-[10%]' },
  { key: 'subTopic', label: 'SUB TOPIC', width: 'w-[11%]' },
  { key: 'specificOutcomes', label: 'SPECIFIC OUTCOMES', width: 'w-[16%]' },
  { key: 'content', label: 'KNOWLEDGE', width: 'w-[13%]' },
  { key: 'skills', label: 'SKILL', width: 'w-[11%]' },
  { key: 'values', label: 'VALUES', width: 'w-[10%]' },
  { key: 'methods', label: 'TL/ METHODS', width: 'w-[10%]' },
  { key: 'materials', label: 'TL/ MATERIALS', width: 'w-[9%]' },
  { key: 'references', label: 'REFERENCE', width: 'w-[6%]' },
];

const blankWeek = (wk: number): Week => ({
  wk, topic: '', subTopic: '', specificOutcomes: '', content: '', skills: '', values: '', methods: '', materials: '', references: '',
});

const empty = (): SchemeOfWork => ({
  subject: '', term: '1', year: String(new Date().getFullYear()),
  tsNo: '', grade: '', department: '', district: '',
  weeks: Array.from({ length: 13 }, (_, index) => blankWeek(index + 1)),
});

const cellBorder = { style: BorderStyle.SINGLE, size: 6, color: '000000' };
const allBorders = { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder };
const tr = (text: string, opts: { bold?: boolean; size?: number } = {}) =>
  new TextRun({ text: text || ' ', font: 'Times New Roman', size: opts.size ?? 18, bold: opts.bold });
const docCell = (text: string, bold = false, columnSpan?: number) => new TableCell({
  borders: allBorders,
  columnSpan,
  margins: { top: 60, bottom: 60, left: 70, right: 70 },
  children: [new Paragraph({ alignment: bold ? AlignmentType.CENTER : undefined, children: [tr(text, { bold })] })],
});

interface SchemeIdentity { school: string; teacher: string; province: string; classes: string; curriculum: string }

function buildDocx(s: SchemeOfWork, identity: SchemeIdentity): Document {
  const summary = new Table({
    width: { size: 15400, type: WidthType.DXA },
    rows: [
      new TableRow({ children: ['GRADE', 'TERM', 'YEAR', 'CURRICULUM'].map(label => docCell(label, true)) }),
      new TableRow({ children: [`Grade ${s.grade}`, s.term, s.year, identity.curriculum].map(value => docCell(value, true)) }),
    ],
  });
  const schoolRows = [
    ['School', identity.school, 'Province', identity.province],
    ['District', s.district, 'Class(es)', identity.classes],
    ['Teacher', identity.teacher, 'TS Number', s.tsNo],
  ];
  const schoolTable = new Table({
    width: { size: 15400, type: WidthType.DXA },
    rows: schoolRows.map(row => new TableRow({ children: row.map((value, index) => docCell(value || '—', index % 2 === 0)) })),
  });
  const header = new TableRow({ tableHeader: true, children: COLS.map(column => docCell(column.label, true)) });
  const rows = s.weeks.map(week => new TableRow({
    children: COLS.map(column => docCell(String(week[column.key] ?? ''))),
  }));
  const table = new Table({
    width: { size: 15400, type: WidthType.DXA },
    columnWidths: [600, 1400, 1600, 2400, 1900, 1700, 1500, 1600, 1600, 1100],
    layout: TableLayoutType.FIXED,
    rows: [header, ...rows],
  });
  return new Document({
    styles: { default: { document: { run: { font: 'Times New Roman', size: 20 } } } },
    sections: [{
      properties: { page: { size: { width: 16838, height: 11906 }, margin: { top: 720, bottom: 720, left: 720, right: 720 } } },
      children: [
        new Paragraph({ alignment: AlignmentType.CENTER, children: [tr('REPUBLIC OF ZAMBIA', { bold: true, size: 30 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [tr('MINISTRY OF EDUCATION', { size: 24 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 360, after: 120 }, children: [tr('Scheme of Work', { bold: true, size: 44 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 360 }, children: [tr(s.subject.toUpperCase(), { bold: true, size: 30 })] }),
        summary,
        new Paragraph({ spacing: { before: 240, after: 100 }, children: [tr('SCHOOL & TEACHER', { bold: true, size: 24 })] }),
        schoolTable,
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({ children: [tr(`Prepared by Class Teacher: ____________________    Date: ____________________`, { size: 20 })] }),
        new Paragraph({ spacing: { after: 240 }, children: [tr(`Checked by H.O.D.: ____________________    Date: ____________________`, { size: 20 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [tr(`GRADE ${s.grade} ${s.subject.toUpperCase()} TERM ${s.term}`, { bold: true, size: 24 })] }),
        table,
      ],
    }],
  });
}

const inputCls = 'w-full bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-primary/40 px-1 py-0.5 text-xs resize-y';
const weekKinds: SchemeWeekKind[] = ['Teaching', 'Revision', 'Test', 'Break'];

const SchemeOfWorkPage: React.FC = () => {
  const { school } = useSchool();
  const { profile } = useProfile();
  const [s, setS] = useState<SchemeOfWork>(empty());
  const [plans, setPlans] = useState<SchemeWeekPlan[]>(emptySchemePlans());
  const [activeWeek, setActiveWeek] = useState(0);
  const [loading, setLoading] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [sourceSnapshot, setSourceSnapshot] = useState<TeacherSource>(manualTeacherSource);
  const printRef = useRef<HTMLDivElement>(null);
  const [syl, setSyl] = useState<CurriculumSelection | null>(null);
  const [references, setReferences] = useState('');
  const [framework, setFramework] = useState<'CBC' | 'OBC' | ''>('');
  const [classes, setClasses] = useState('');
  const [outline, setOutline] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setS(previous => ({ ...previous, tsNo: previous.tsNo || profile.ts_number || '' }));
  }, [profile?.ts_number]);

  useEffect(() => {
    if (!syl?.subject) return;
    setSourceSnapshot({ url: syl.subject.syllabus_url, title: syl.subject.source_title, status: syl.subject.verification_status, framework: syl.subject.framework });
    setS(previous => ({ ...previous, subject: syl.subject?.name || previous.subject, grade: syl.grade ? gradeLabel(syl.grade).replace(/^Grade /, '') : previous.grade }));
  }, [syl?.subject?.id, syl?.grade]);

  const setField = <K extends keyof SchemeOfWork>(key: K, value: SchemeOfWork[K]) => setS(previous => ({ ...previous, [key]: value }));
  const setWeek = (index: number, field: keyof Week, value: string | number) =>
    setS(previous => ({ ...previous, weeks: previous.weeks.map((week, weekIndex) => weekIndex === index ? { ...week, [field]: value } : week) }));
  const updatePlan = (patch: Partial<SchemeWeekPlan>) => setPlans(previous => previous.map((plan, index) => index === activeWeek ? { ...plan, ...patch } : plan));
  const activePlan = plans[activeWeek];
  const activeSelection = syl ? schemePlanSelection(activePlan, syl.topics, syl.competences) : { topic: undefined, competences: [] };
  const unplanned = plans.filter(plan => !schemePlanReady([plan])).length;

  const sourceReference = (topicPage?: number | null) => [
    references, syl?.subject?.framework, syl?.subject?.source_title, syl?.subject?.syllabus_url,
    topicPage ? `PDF page ${topicPage}` : '',
    syl?.subject?.verification_status === 'syllabus_verified' ? 'Source-checked topic scope' : 'Draft — verify against CDC syllabus',
  ].filter(Boolean).join('; ');

  const weeksFromPlans = () => plans.map(plan => {
    const base = blankWeek(plan.wk);
    if (plan.kind === 'Test' || plan.kind === 'Break') return { ...base, topic: plan.eventLabel.trim() };
    const { topic, competences } = syl ? schemePlanSelection(plan, syl.topics, syl.competences) : { topic: undefined, competences: [] };
    if (!topic) return base;
    return {
      ...base,
      topic: `${topic.code || ''} ${topic.title}`.trim(),
      subTopic: competences.map(competence => competence.code).join('; '),
      specificOutcomes: competences.length ? competences.map(competence => competence.title).join('; ') : (topic.objectives || []).join('; '),
      references: sourceReference(topic.source_page),
    };
  });

  const autoPlan = () => {
    if (!syl?.topics.length) return;
    setPlans(autoSchemePlans(syl.topics, syl.competences));
    setActiveWeek(0);
    toast.success('All 13 weeks planned in syllabus order');
  };

  const reviewManually = () => {
    setS(previous => ({ ...previous, weeks: weeksFromPlans() }));
    setReviewing(true);
  };

  const aiFill = async () => {
    if (!syl?.subject || !syl.topics.length || !schemePlanReady(plans)) { toast.error('Plan every week before generating.'); return; }
    setLoading(true);
    try {
      const assignments = plans.map(plan => ({ plan, selection: schemePlanSelection(plan, syl.topics, syl.competences) }));
      const sys = `Create a Zambian teacher's scheme of work. Return ONLY a JSON object {"weeks":[{"wk":1,"topic":"","subTopic":"","specificOutcomes":"","content":"","skills":"","values":"","methods":"","materials":"","references":""}]} with exactly 13 ordered weeks. Follow the teacher's week assignments exactly; never move, substitute or add topics or outcomes. For Test or Break weeks put only the supplied event in topic and leave all other teaching fields blank. For Teaching and Revision weeks expand knowledge, skills, values, teaching/learning methods and materials with realistic low-resource Zambian activities. Use bullet points inside cells where helpful. Cite only teacher-listed references or supplied syllabus evidence. Week assignments: ${JSON.stringify(assignments.map(({ plan, selection }) => ({ week: plan.wk, kind: plan.kind, event: plan.eventLabel, topic: selection.topic, selectedOutcomes: selection.competences })))}. Teacher-listed references: ${references}. Classes: ${classes}. Curriculum source: ${JSON.stringify(syl.subject)}`;
      const { data, error } = await invokeLessonGenerator(supabase, {
        subject: syl.subject.name, grade: gradeLabel(syl.grade), topic: `Term ${s.term} scheme of work`, duration: '13 weeks', systemOverride: sys, jsonOnly: true,
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const generated = parseSchemeDraft(data?.lessonPlan ?? '');
      setSourceSnapshot({ url: syl.subject.syllabus_url, title: syl.subject.source_title, status: syl.subject.verification_status, framework: syl.subject.framework });
      setS(previous => ({
        ...previous,
        subject: syl.subject?.name ?? previous.subject,
        grade: gradeLabel(syl.grade).replace(/^Grade /, ''),
        weeks: assignments.map(({ plan, selection }, index) => {
          if (plan.kind === 'Test' || plan.kind === 'Break') return { ...blankWeek(plan.wk), topic: plan.eventLabel.trim() };
          const grounded = groundSchemeWeek(generated[index], selection.topic, sourceReference(selection.topic?.source_page)) as Week;
          return {
            ...grounded,
            wk: plan.wk,
            subTopic: selection.competences.map(competence => competence.code).join('; ') || grounded.subTopic,
            specificOutcomes: selection.competences.length ? selection.competences.map(competence => competence.title).join('; ') : (selection.topic?.objectives || []).join('; '),
            references: sourceReference(selection.topic?.source_page),
          };
        }),
      }));
      toast.success('Scheme generated from your weekly plan');
      setReviewing(true);
    } catch (error) {
      if ((error as Error).name !== 'AbortError') toast.error(error instanceof Error ? error.message : 'Generation failed');
    } finally { setLoading(false); }
  };

  const identity: SchemeIdentity = {
    school: school?.name ?? profile?.school ?? 'School name not configured',
    teacher: profile?.full_name || '', province: profile?.province || '', classes,
    curriculum: framework || syl?.subject?.framework || '',
  };

  const exportDocx = async () => {
    try {
      const blob = await Packer.toBlob(buildDocx(s, identity));
      saveAs(blob, `SchemeOfWork_${s.subject || 'Subject'}_Grade${s.grade}_Term${s.term}.docx`);
      toast.success('Downloaded editable Word scheme');
    } catch { toast.error('Export failed'); }
  };

  const saveToWorkspace = async () => {
    setLoading(true);
    try {
      const content = `# ${s.subject || 'Scheme of work'} · Term ${s.term} · ${s.year}\n\nGrade: ${s.grade}\nTeacher: ${identity.teacher}\nTS Number: ${s.tsNo}\nSchool: ${identity.school}\nDistrict: ${s.district}\nProvince: ${identity.province}\nClasses: ${classes}\nCurriculum: ${identity.curriculum}\n\n${sourceText(sourceSnapshot)}\n\n${s.weeks.map(week => `## Week ${week.wk}: ${week.topic}\n${week.subTopic}\n\nOutcomes: ${week.specificOutcomes}\n\nKnowledge: ${week.content}\nSkills: ${week.skills}\nValues: ${week.values}\nTL/ Methods: ${week.methods}\nTL/ Materials: ${week.materials}\nReferences: ${week.references}`).join('\n\n')}`;
      await createNote({ title: `${s.subject || 'Scheme of work'} · Term ${s.term}`, content, tags: ['workspace-document', 'scheme'] });
      toast.success('Saved to your workspace');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not save the scheme'); }
    finally { setLoading(false); }
  };

  return <div className="space-y-4">
    <div className={`print:hidden space-y-4 ${reviewing ? 'hidden' : ''}`}>
      <TeacherWizardProgress step={outline ? 2 : 1} total={2} />
      <h2 className="text-xl font-semibold">Create a scheme of work</h2>
      {!outline ? <>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">{(['CBC', 'OBC'] as const).map(value => <Button key={value} variant={framework === value ? 'secondary' : 'ghost'} onClick={() => setFramework(value)}>{value === 'CBC' ? 'New · CBC' : 'Old · OBC'}</Button>)}</div>
        <CurriculumPicker key={framework} framework={framework} depth="topic" onChange={selection => { setSyl(selection); setPlans(emptySchemePlans()); }} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Label className="space-y-1.5">Term<select aria-label="Scheme term" value={s.term} onChange={event => setField('term', event.target.value)} className="h-10 w-full rounded-md border bg-background px-3"><option value="1">Term 1</option><option value="2">Term 2</option><option value="3">Term 3</option></select></Label>
          <Label className="space-y-1.5">Year<Input aria-label="Scheme year" type="number" value={s.year} onChange={event => setField('year', event.target.value)} /></Label>
          <Label className="col-span-2 space-y-1.5 sm:col-span-1">Department<Input value={s.department} onChange={event => setField('department', event.target.value)} /></Label>
          <Label className="space-y-1.5">District<Input value={s.district} onChange={event => setField('district', event.target.value)} /></Label>
          <Label className="col-span-2 space-y-1.5 sm:col-span-1">Classes / streams<Input value={classes} onChange={event => setClasses(event.target.value)} /></Label>
        </div>
        <Label className="block space-y-2">Textbooks & references<Textarea value={references} onChange={event => setReferences(event.target.value)} rows={3} placeholder="Optional; the verified syllabus source is included automatically" /></Label>
        <Button disabled={!syl?.subject || !syl.topics.length} onClick={() => setOutline(true)}>Plan the 13 weeks</Button>
      </> : <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4"><div><h3 className="text-lg font-semibold">{gradeLabel(syl?.grade || '')} {syl?.subject?.name}</h3><p className="text-sm text-muted-foreground">Term {s.term}, {s.year} · 13 weeks · {framework}</p></div><Button variant="link" onClick={() => setOutline(false)}>Edit setup</Button></div>
        <p className="text-sm text-muted-foreground">Choose a topic and outcomes for each week, or fill every week in syllabus order. You can edit the generated document later.</p>
        <Button variant="outline" className="gap-2" onClick={autoPlan}><ListOrdered className="h-4 w-4" />Plan all weeks in syllabus order</Button>
        <div className="flex gap-2 overflow-x-auto pb-2" aria-label="Scheme weeks">{plans.map((plan, index) => {
          const selection = syl ? schemePlanSelection(plan, syl.topics, syl.competences) : { topic: undefined };
          return <button key={plan.wk} aria-label={`Week ${plan.wk}`} aria-pressed={activeWeek === index} onClick={() => setActiveWeek(index)} className={`min-w-36 rounded-xl border p-3 text-left ${activeWeek === index ? 'border-primary bg-accent' : 'bg-card'}`}><span className="text-xs font-semibold text-primary">Week {plan.wk}</span><span className="mt-1 block truncate text-xs">{plan.kind === 'Test' || plan.kind === 'Break' ? plan.eventLabel || plan.kind : selection.topic?.title || 'Not planned yet'}</span></button>;
        })}</div>
        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Week {activePlan.wk}</p><h3 className="mt-1 text-xl font-semibold">{activePlan.kind === 'Test' || activePlan.kind === 'Break' ? activePlan.eventLabel || activePlan.kind : activeSelection.topic?.title || 'Choose what happens this week'}</h3></div>
          <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1">{weekKinds.map(kind => <Button size="sm" key={kind} variant={activePlan.kind === kind ? 'secondary' : 'ghost'} aria-pressed={activePlan.kind === kind} onClick={() => updatePlan({ kind, eventLabel: kind === 'Test' ? activePlan.eventLabel || 'END OF TERM TEST' : kind === 'Break' ? activePlan.eventLabel || 'SCHOOL BREAK' : '' })}>{kind}</Button>)}</div>
          {activePlan.kind === 'Test' || activePlan.kind === 'Break' ? <Label className="block rounded-xl bg-accent/60 p-4 text-sm">What happens this week<Input className="mt-2 bg-background" aria-label={`Week ${activePlan.wk} event`} value={activePlan.eventLabel} onChange={event => updatePlan({ eventLabel: event.target.value })} /></Label> : <>
            <Label className="block space-y-2">Syllabus topic<select aria-label={`Week ${activePlan.wk} topic`} value={activePlan.topicId} onChange={event => { const topicId = event.target.value; updatePlan({ topicId, competenceIds: syl?.competences.filter(competence => competence.topic_id === topicId).map(competence => competence.id) || [] }); }} className="h-11 w-full rounded-md border bg-background px-3"><option value="">Choose a topic…</option>{syl?.topics.map(topic => <option key={topic.id} value={topic.id}>{topic.code ? `${topic.code} — ` : ''}{topic.title}</option>)}</select></Label>
            {activeSelection.topic && <fieldset className="space-y-2"><legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Outcomes this week · {activeSelection.competences.length || activeSelection.topic.objectives?.length || 0} selected</legend>
              {syl?.competences.filter(competence => competence.topic_id === activeSelection.topic?.id).map(competence => <Label key={competence.id} className="flex items-start gap-3 rounded-xl border border-border p-3 text-sm leading-relaxed"><Checkbox aria-label={competence.title} checked={activePlan.competenceIds.includes(competence.id)} onCheckedChange={checked => updatePlan({ competenceIds: checked ? [...activePlan.competenceIds, competence.id] : activePlan.competenceIds.filter(id => id !== competence.id) })} /><span>{competence.code} · {competence.title}</span></Label>)}
              {!syl?.competences.some(competence => competence.topic_id === activeSelection.topic?.id) && (activeSelection.topic.objectives || []).map(objective => <p key={objective} className="rounded-lg bg-muted p-3 text-sm">{objective}</p>)}
            </fieldset>}
          </>}
          <div className="flex justify-between"><Button variant="ghost" size="sm" disabled={activeWeek === 0} onClick={() => setActiveWeek(activeWeek - 1)}>Previous week</Button><Button variant="ghost" size="sm" disabled={activeWeek === 12} onClick={() => setActiveWeek(activeWeek + 1)}>Next week</Button></div>
        </section>
        <p className={`text-sm ${unplanned ? 'text-muted-foreground' : 'text-primary'}`}>{unplanned ? `${unplanned} ${unplanned === 1 ? 'week still needs' : 'weeks still need'} a topic or event.` : 'All weeks planned. You’re ready.'}</p>
      </div>}
    </div>
    {(reviewing || outline) && <DocumentFlow reviewing={reviewing} loading={loading} ready={!!syl?.subject && !!syl.topics.length && schemePlanReady(plans)} onGenerate={aiFill} onReview={reviewManually} onSetup={() => setReviewing(false)} />}
    {reviewing && <div className="print:hidden flex flex-wrap items-center gap-2">
      <span className="mr-auto text-sm font-medium">Draft · {s.subject || 'Scheme of work'} · 13 weeks</span>
      <Button variant="outline" disabled={loading} onClick={saveToWorkspace}><Save className="h-4 w-4" />Save</Button>
      <Button variant="outline" onClick={() => printWorkspaceElement(printRef.current, { landscape: true })} className="gap-2"><Printer className="h-4 w-4" />Print / PDF</Button>
      <Button onClick={exportDocx} className="gap-2"><Download className="h-4 w-4" />Export .docx</Button>
    </div>}

    <div ref={printRef} className={`${reviewing ? '' : 'hidden print:block'} max-w-full overflow-x-auto print:overflow-visible`}>
      {reviewing && <section className="mx-auto mb-6 max-w-3xl space-y-8 rounded-xl border border-border bg-card p-6 text-center font-serif">
        <div><p className="text-lg font-bold uppercase tracking-widest">Republic of Zambia</p><p className="uppercase tracking-wider text-muted-foreground">Ministry of Education</p></div>
        <div><h2 className="text-3xl font-bold underline decoration-primary underline-offset-8 sm:text-4xl">Scheme of Work</h2><p className="mt-6 text-2xl font-bold uppercase">{s.subject}</p></div>
        <table className="w-full table-fixed border-collapse text-[10px] sm:text-sm"><tbody><tr>{['GRADE', 'TERM', 'YEAR', 'CURRICULUM'].map(label => <th key={label} className="break-words border border-border p-2 sm:p-3">{label}</th>)}</tr><tr>{[`Grade ${s.grade}`, s.term, s.year, identity.curriculum].map((value, index) => <td key={index} className="break-words border border-border p-2 font-bold sm:p-3">{value}</td>)}</tr></tbody></table>
        <div className="text-left"><h3 className="mb-3 font-bold text-primary">SCHOOL & TEACHER</h3><table className="w-full border-collapse text-left text-sm"><tbody>{[['School', identity.school, 'Province', identity.province], ['District', s.district, 'Class(es)', classes], ['Teacher', identity.teacher, 'TS Number', s.tsNo]].map((row, index) => <tr key={index}>{row.map((value, cell) => <td key={cell} className={`border-b border-border p-3 ${cell % 2 ? 'font-bold' : 'text-muted-foreground'}`}>{value || '—'}</td>)}</tr>)}</tbody></table></div>
        <p className="text-xs text-muted-foreground">{sourceSnapshot.title || sourceSnapshot.framework} · {sourceSnapshot.status}</p>
      </section>}
      <Card className="min-w-[1200px] rounded-lg border-foreground/20">
        <CardContent className="bg-background p-6 font-serif text-sm print:p-0">
          <div className="mb-4 grid grid-cols-2 gap-6 text-sm"><p><strong>Prepared by Class Teacher:</strong> ____________________ &nbsp; <strong>Date:</strong> ____________</p><p><strong>Checked by H.O.D.:</strong> ____________________ &nbsp; <strong>Date:</strong> ____________</p></div>
          <h3 className="mb-3 text-center font-bold uppercase underline">Grade {s.grade} {s.subject} Term {s.term}</h3>
          <table className="w-full border-collapse border border-foreground text-xs">
            <thead><tr className="bg-muted/30">{COLS.slice(0, 4).map(column => <th key={column.key} rowSpan={2} className={`border border-foreground p-1.5 ${column.width} text-center`}>{column.label}</th>)}<th colSpan={3} className="border border-foreground p-1.5 text-center">CONTENT</th>{COLS.slice(7).map(column => <th key={column.key} rowSpan={2} className={`border border-foreground p-1.5 ${column.width} text-center`}>{column.label}</th>)}</tr><tr className="bg-muted/30">{COLS.slice(4, 7).map(column => <th key={column.key} className={`border border-foreground p-1.5 ${column.width} text-center`}>{column.label}</th>)}</tr></thead>
            <tbody>{s.weeks.map((week, index) => <tr key={index}>{COLS.map(column => <td key={column.key} className="border border-foreground p-1 align-top">{column.key === 'wk' ? <div className="text-center font-bold">{week.wk}</div> : <textarea aria-label={`Week ${week.wk} ${column.label}`} className={inputCls} rows={3} value={String(week[column.key] ?? '')} onChange={event => setWeek(index, column.key, event.target.value)} />}</td>)}</tr>)}</tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  </div>;
};

export default SchemeOfWorkPage;
