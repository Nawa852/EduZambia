/** Printed layouts for lesson plans, schemes of work and lesson notes, matching the teacher's supplied samples. */

export const esc = (value: unknown) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (value: unknown) => esc(String(value ?? '').trim()).replace(/\n/g, '<br>');
const cssText = (value: string) => value.replace(/["\\\n\r]/g, ' ').trim();

export const FONT_LINK = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&family=Lato:ital,wght@0,400;0,700;1,400&family=Tinos:wght@400;700&family=Work+Sans:wght@400;500;600;700;800&display=swap"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.17.0/dist/katex.min.css">';

/** Wraps a document body so the on-screen preview and the print frame share one stylesheet. */
export function pageHtml(body: string, css: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${FONT_LINK}<style>*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}img{max-width:100%}@media screen{body{padding:20px 16px}.sheet{max-width:820px;margin:0 auto}.sheet.wide{max-width:1120px;overflow-x:auto}}${css}</style></head><body>${body}</body></html>`;
}

// ───────────────────────── Scheme of work ─────────────────────────

export interface SchemeWeekRow { wk: number; topic: string; subTopic: string; specificOutcomes: string; content: string; skills: string; values: string; methods: string; materials: string; references: string }
export type SchemeColumnKey = keyof SchemeWeekRow;
export interface SchemeColumn { key: SchemeColumnKey; label: string; width: number; bullets?: boolean }

/**
 * The new curriculum (CBC) scheme has nine columns: competences, learning activities and expected standard.
 * The old curriculum keeps the ten-column knowledge / skill / values layout.
 */
export function schemeColumns(curriculum: string): SchemeColumn[] {
  if (/cbc|competenc/i.test(curriculum)) return [
    { key: 'wk', label: 'WEEK', width: 6.5 }, { key: 'topic', label: 'TOPIC', width: 10 }, { key: 'subTopic', label: 'SUB-TOPIC', width: 10 },
    { key: 'specificOutcomes', label: 'SPECIFIC COMPETENCES', width: 15.5 }, { key: 'content', label: 'LEARNING ACTIVITIES', width: 15.5, bullets: true },
    { key: 'skills', label: 'EXPECTED STANDARD', width: 11 }, { key: 'methods', label: 'TL/ METHODS', width: 10, bullets: true },
    { key: 'materials', label: 'TL/ MATERIALS', width: 12, bullets: true }, { key: 'references', label: 'REFERENCES', width: 9.5, bullets: true },
  ];
  return [
    { key: 'wk', label: 'WEEK', width: 5.5 }, { key: 'topic', label: 'TOPIC', width: 9.5 }, { key: 'subTopic', label: 'SUB-TOPIC', width: 9.5 },
    { key: 'specificOutcomes', label: 'SPECIFIC OUTCOMES', width: 14 }, { key: 'content', label: 'KNOWLEDGE', width: 12.5, bullets: true },
    { key: 'skills', label: 'SKILL', width: 10.5, bullets: true }, { key: 'values', label: 'VALUES', width: 9.5, bullets: true },
    { key: 'methods', label: 'TL/ METHODS', width: 10, bullets: true }, { key: 'materials', label: 'TL/ MATERIALS', width: 10.5, bullets: true },
    { key: 'references', label: 'REFERENCES', width: 8.5 },
  ];
}

/** Splits a cell written as lines, bullets or "a; b; c" into separate bullet lines. */
export function cellLines(value: string): string[] {
  return String(value ?? '').split(/\n|;\s+/).map(line => line.replace(/^\s*(?:[•\-*–]|\d+[.)])\s*/, '').trim()).filter(Boolean);
}

export interface SchemeDocument {
  subject: string; grade: string; term: string; year: string; curriculum: string;
  school: string; province: string; district: string; classes: string; teacher: string; tsNo: string;
  weeks: SchemeWeekRow[]; crest: string;
}

const schemeCss = `@page{size:A4 landscape;margin:12mm 10mm 14mm;@bottom-center{content:"Page " counter(page) " of " counter(pages);font:9pt Arimo,Arial,sans-serif;color:#111}}@page:first{@bottom-center{content:none}}
body{font-family:Arimo,Arial,Helvetica,sans-serif;font-size:8.5pt;line-height:1.35}
.cover{text-align:center;padding:4mm 14mm 0;page-break-after:always;break-after:page}
.cover img{height:30mm}.roz{margin:3mm 0 0;font-weight:700;letter-spacing:.22em;color:#5b5346;font-size:11pt}.moe{margin:1mm 0 0;letter-spacing:.2em;color:#948b7b;font-size:10pt}
.cover h1{font-family:Tinos,'Times New Roman',serif;font-size:36pt;color:#b4472b;margin:6mm 0 0;line-height:1.1}.bar{width:52mm;height:1px;border-top:2.5px solid #b4472b;margin:2mm auto 3mm}
.subj{font-weight:700;font-size:17pt;letter-spacing:.14em;text-transform:uppercase;margin:0 0 6mm}
.meta{display:grid;grid-template-columns:repeat(4,1fr);border:1.5px solid #8f897c;border-radius:6px;overflow:hidden}.meta div{padding:3.5mm 2mm;border-left:1px solid #b9b3a6}.meta div:first-child{border-left:0}.meta small{display:block;font-size:8pt;font-weight:700;letter-spacing:.14em;color:#948b7b}.meta b{font-size:14pt}
.who{margin-top:6mm;text-align:left;background:#f8f6f2;border:1.5px solid #d6cfc4;border-radius:8px;padding:6mm 6mm 8mm}.who h2{margin:0 0 2mm;font-size:10.5pt;letter-spacing:.12em;color:#b4472b}
.pairs{display:grid;grid-template-columns:1fr 1fr;column-gap:0}.pair{display:flex;justify-content:space-between;gap:4mm;border-bottom:1px solid #8f897c;padding:3.2mm 6mm 1mm 0;font-size:11.5pt}.pair span{color:#5b5346}.pair b{text-align:right}
.signs{display:flex;justify-content:center;gap:16mm;margin-top:20mm}.signs div{width:76mm;border-top:1.5px solid #111;padding-top:2mm;font-size:10pt}.signs b{display:block;font-size:11pt}.signs span{color:#5b5346}
.term{font-size:13pt;font-weight:700;margin:0 0 4mm;text-transform:uppercase}
table.scheme{width:100%;border-collapse:collapse;table-layout:fixed}table.scheme th,table.scheme td{border:1.5px solid #111;padding:1.8mm 1.8mm;vertical-align:top;text-align:left;word-wrap:break-word;overflow-wrap:anywhere}
table.scheme th{text-align:center;vertical-align:middle;font-size:8.5pt;padding:3mm 1.5mm}table.scheme thead{display:table-header-group}table.scheme tr{page-break-inside:avoid;break-inside:avoid}
td.event{text-align:center;font-weight:700;letter-spacing:.08em;vertical-align:middle;padding:5mm}
@media screen{.cover{border-bottom:1px dashed #bbb;padding-bottom:10mm;margin-bottom:10mm}.sheet.wide .inner{min-width:1000px}}`;

export function schemeHtml(doc: SchemeDocument) {
  const cols = schemeColumns(doc.curriculum);
  const grade = /^(grade|form|ece)/i.test(doc.grade.trim()) ? doc.grade : `Grade ${doc.grade}`;
  const pair = (label: string, value: string) => `<div class="pair"><span>${esc(label)}</span><b>${text(value) || '—'}</b></div>`;
  const cell = (week: SchemeWeekRow, col: SchemeColumn) => {
    const raw = String(week[col.key] ?? '');
    if (col.key === 'wk') return esc(week.wk);
    const lines = cellLines(raw);
    return col.bullets && lines.length ? lines.map(line => `• ${esc(line)}`).join('<br>') : text(raw);
  };
  const rows = doc.weeks.map(week => {
    const others = cols.slice(2).every(col => !String(week[col.key] ?? '').trim());
    if (week.topic.trim() && others) return `<tr><td>${esc(week.wk)}</td><td class="event" colspan="${cols.length - 1}">${esc(week.topic.trim().toUpperCase())}</td></tr>`;
    return `<tr>${cols.map(col => `<td>${cell(week, col)}</td>`).join('')}</tr>`;
  }).join('');
  const body = `<div class="sheet wide"><div class="inner">
<section class="cover"><img src="${esc(doc.crest)}" alt="Coat of arms of Zambia"><p class="roz">REPUBLIC OF ZAMBIA</p><p class="moe">MINISTRY OF EDUCATION</p>
<h1>Scheme of Work</h1><div class="bar"></div><p class="subj">${esc(doc.subject)}</p>
<div class="meta"><div><small>GRADE</small><b>${esc(grade)}</b></div><div><small>TERM</small><b>${esc(doc.term)}</b></div><div><small>YEAR</small><b>${esc(doc.year)}</b></div><div><small>CURRICULUM</small><b>${esc(doc.curriculum) || '—'}</b></div></div>
<div class="who"><h2>SCHOOL &amp; TEACHER</h2><div class="pairs">${pair('School', doc.school)}${pair('Province', doc.province)}${pair('District', doc.district)}${pair('Class(es)', doc.classes)}${pair('Teacher', doc.teacher)}${pair('TS Number', doc.tsNo)}</div></div>
<div class="signs"><div><b>Prepared by</b><span>Class Teacher &nbsp;·&nbsp; Date</span></div><div><b>Checked by</b><span>H.O.D. &nbsp;·&nbsp; Date</span></div></div></section>
<h2 class="term">Term ${esc(doc.term)}.</h2>
<table class="scheme"><colgroup>${cols.map(col => `<col style="width:${col.width}%">`).join('')}</colgroup><thead><tr>${cols.map(col => `<th>${esc(col.label).replace(/\/ /, '/<br>').replace(/^(SPECIFIC|LEARNING|EXPECTED) /, '$1<br>')}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
</div></div>`;
  return pageHtml(body, schemeCss);
}

// ───────────────────────── Lesson plan ─────────────────────────

export interface LessonPlanRow { content: string; minutes?: string; teacher: string; learners: string; method?: string }
export interface LessonPlanDocument {
  crest: string; teacher: string; school: string; grade: string; subject: string; date: string; time: string; duration: string; pupils: string;
  topic: string; subTopic: string; outcomes: string[]; rationale: string; prerequisite: string; references: string; teachingAids: string;
  rows: LessonPlanRow[]; homework: string; evaluation: string; objective?: string; goal?: string; textbookReferences?: string;
}

const planCss = `@page{size:A4 portrait;margin:12mm 13mm 14mm}
body{font-family:'Work Sans',Arial,sans-serif;font-size:10.5pt;line-height:1.55}
.crest{text-align:center}.crest img{height:27mm}.crest p{margin:0;font-family:Tinos,'Times New Roman',serif}.crest .roz{letter-spacing:.3em;color:#5b5346;font-size:10pt;margin-top:2mm}.crest .moe{font-weight:700;font-size:16pt;letter-spacing:.08em;margin-top:1mm}.crest .ttl{font-weight:700;font-size:15pt;letter-spacing:.25em;text-decoration:underline;text-underline-offset:3px;margin-top:1mm}
.rule{border-top:2px solid #111;margin:4.5mm 0 3mm}
.fields{display:grid;grid-template-columns:1fr 1fr;column-gap:12mm;row-gap:2.6mm;font-family:Tinos,'Times New Roman',serif;font-size:12pt}.f{display:flex;align-items:flex-end;gap:2.2mm;min-width:0}.f b{white-space:nowrap}.f span{flex:1;min-width:0;border-bottom:1px solid #9a9488;min-height:5.5mm;padding:0 .5mm}.f.full{grid-column:1/-1}
.sec{margin-top:4mm}.sec h3{font-size:10.5pt;font-weight:700;margin:0 0 1mm}.sec p,.sec ol{margin:0;text-align:justify}.sec ol{padding-left:0;list-style:none}
h2.dev{text-align:center;font-family:Tinos,'Times New Roman',serif;font-size:13pt;text-decoration:underline;letter-spacing:.06em;margin:7mm 0 3mm;page-break-after:avoid}
table.dev{width:100%;border-collapse:collapse;table-layout:fixed;font-family:Arimo,Arial,sans-serif;font-size:9.5pt;line-height:1.5}table.dev th,table.dev td{border:1.5px solid #111;padding:2.2mm 2.4mm;vertical-align:top;text-align:left;overflow-wrap:anywhere}
table.dev th{background:#e5e7eb;text-align:center;font-size:9.5pt;padding:3mm 1mm}table.dev thead{display:table-header-group}
.eval{margin-top:7mm;page-break-inside:avoid;break-inside:avoid}.eval h4{font-size:10.5pt;margin:0 0 2mm;text-transform:uppercase}.dots{border-bottom:2px dotted #333;height:8.5mm;width:80%}
@media screen and (max-width:560px){.fields{grid-template-columns:1fr}}`;

export function lessonPlanHtml(doc: LessonPlanDocument) {
  const field = (label: string, value: string, full = false) => `<div class="f${full ? ' full' : ''}"><b>${label}:</b><span>${text(value)}</span></div>`;
  const section = (label: string, value: string) => value.trim() ? `<div class="sec"><h3>${label}:</h3><p>${text(value)}</p></div>` : '';
  const outcomes = doc.outcomes.map(outcome => outcome.trim()).filter(Boolean);
  const duration = doc.duration.trim() ? (/\d$/.test(doc.duration.trim()) ? `${doc.duration.trim()} Minutes` : doc.duration.trim()) : '';
  const rows = doc.rows.filter(row => row.teacher.trim() || row.learners.trim()).map(row => `<tr><td>${text(row.content.toUpperCase())}${row.minutes?.trim() ? `<br>(${esc(row.minutes.trim())})` : ''}</td><td>${text(row.teacher)}</td><td>${text(row.learners)}</td><td>${text(row.method ?? '')}</td></tr>`).join('');
  const dots = '<div class="dots"></div>'.repeat(4);
  const body = `<div class="sheet">
<header class="crest"><img src="${esc(doc.crest)}" alt="Coat of arms of Zambia"><p class="roz">REPUBLIC OF ZAMBIA</p><p class="moe">MINISTRY OF EDUCATION</p><p class="ttl">LESSON PLAN</p></header>
<div class="rule"></div>
<div class="fields">${field('NAME', doc.teacher)}${field('DATE', doc.date)}${field('SCHOOL', doc.school)}${field('TIME', doc.time)}${field('GRADE', doc.grade)}${field('DURATION', duration)}${field('SUBJECT', doc.subject)}${field('NO. OF PUPILS', doc.pupils)}${field('TOPIC', doc.topic, true)}${field('SUB TOPIC', doc.subTopic, true)}</div>
${outcomes.length ? `<div class="sec"><h3>Learning Outcomes:</h3><ol>${outcomes.map((outcome, index) => `<li>${index + 1}. ${text(outcome)}</li>`).join('')}</ol></div>` : ''}
${section('Learning Objective', doc.objective ?? '')}${section('Lesson Goal', doc.goal ?? '')}${section('Rationale', doc.rationale)}${section('Prerequisite Knowledge', doc.prerequisite)}${section('References', doc.references)}${section('Textbook References', doc.textbookReferences ?? '')}${section('Teaching Aids', doc.teachingAids)}
<h2 class="dev">LESSON DEVELOPMENT</h2>
<table class="dev"><colgroup><col style="width:22%"><col style="width:28%"><col style="width:28%"><col style="width:22%"></colgroup><thead><tr><th>CONTENT</th><th>TEACHER'S ACTIVITY</th><th>LEARNERS' ACTIVITY</th><th>METHOD</th></tr></thead><tbody>${rows}</tbody></table>
${section('Homework', doc.homework)}${section('Evaluation', doc.evaluation)}
<div class="eval"><h4>Learner's evaluation</h4>${dots}</div><div class="eval"><h4>Teacher's evaluation</h4>${dots}</div>
</div>`;
  return pageHtml(body, planCss);
}

// ───────────────────────── Lesson notes ─────────────────────────

export interface NoteSection { title: string; kind: 'plain' | 'green' | 'amber'; markdown: string }

/** Splits notes into their numbered sections; headings inside code blocks are left alone. */
export function noteSections(markdown: string): NoteSection[] {
  const sections: NoteSection[] = [];
  let current: NoteSection = { title: '', kind: 'plain', markdown: '' };
  let fenced = false;
  for (const line of String(markdown ?? '').replace(/\r/g, '').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const heading = !fenced && line.match(/^##\s+(.+?)\s*#*\s*$/);
    if (heading) {
      if (current.title || current.markdown.trim()) sections.push(current);
      const title = heading[1].replace(/\*\*|__/g, '').replace(/^\d+\s*[.):-]?\s+/, '').trim();
      current = { title, kind: /exit ticket/i.test(title) ? 'amber' : /objective|outcome|summary|recap/i.test(title) ? 'green' : 'plain', markdown: '' };
    } else if (!fenced && !current.title && !sections.length && /^#\s+/.test(line)) continue;
    else current.markdown += `${line}\n`;
  }
  if (current.title || current.markdown.trim()) sections.push(current);
  return sections.map(section => ({ ...section, markdown: section.markdown.trim() }));
}

/** Pictures a note refers to: saved files (img:), drawings still to be made (draw:). */
export function notePictures(markdown: string) {
  const files: string[] = []; const drawings: { caption: string; description: string; raw: string }[] = [];
  for (const match of String(markdown ?? '').matchAll(/!\[([^\]]*)\]\((img|draw):([^)]*)\)/g)) {
    if (match[2] === 'img') { if (/^[\w.-]+$/.test(match[3]) && !files.includes(match[3])) files.push(match[3]); }
    else drawings.push({ caption: match[1].trim(), description: match[3].trim(), raw: match[0] });
  }
  return { files, drawings };
}

/** Adds a picture line at the end of the main teaching section, or at the end when there is none. */
export function insertPicture(markdown: string, caption: string, file: string) {
  const line = `![${caption.replace(/[\[\]\n]/g, ' ').trim() || 'Diagram'}](img:${file})`;
  const lines = markdown.split('\n');
  const start = lines.findIndex(item => /^##\s+.*(subject matter|notes|content|explanation)/i.test(item.replace(/\*\*/g, '')));
  if (start < 0) return `${markdown.trimEnd()}\n\n${line}\n`;
  let end = lines.findIndex((item, index) => index > start && /^##\s+/.test(item));
  if (end < 0) end = lines.length;
  return [...lines.slice(0, end), '', line, '', ...lines.slice(end)].join('\n').replace(/\n{3,}/g, '\n\n');
}

export interface NotesMeta { school: string; subject: string; grade: string; topic: string; subTopic: string; competences: string; date: string; teacher: string }

const notesCss = (footer: string) => `@page{size:A4 portrait;margin:17mm 20mm 20mm;@bottom-left{content:"${cssText(footer)}";font:8.5pt 'Work Sans',Arial,sans-serif;color:#666}@bottom-right{content:"Page " counter(page) " of " counter(pages);font:8.5pt 'Work Sans',Arial,sans-serif;color:#666}}
body{font-family:Lato,Arial,sans-serif;font-size:11pt;line-height:1.62}
.top{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;border-bottom:2.5px solid #1f4d1c;padding-bottom:5px;font-family:'Work Sans',Arial,sans-serif}.top span{font-size:9pt;font-weight:600;letter-spacing:.14em;color:#5b5346;text-transform:uppercase}.top b{font-size:11pt;letter-spacing:.22em;color:#1f4d1c;white-space:nowrap}
h1{font-family:'Work Sans',Arial,sans-serif;font-weight:800;font-size:21pt;line-height:1.2;margin:14px 0 14px}
.card{border:1px solid #d5d5d5;border-radius:6px;padding:2px 18px;margin-bottom:22px}.row{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:9px 0;border-top:1px solid #e3dede}.row:first-child{border-top:0}.row.one{grid-template-columns:1fr}.card small{display:block;font:700 7.5pt 'Work Sans',Arial,sans-serif;letter-spacing:.14em;color:#5b5346}
.sec{margin-top:20px}.sec>h2{display:flex;align-items:center;gap:10px;font:700 13.5pt 'Work Sans',Arial,sans-serif;margin:0 0 10px;page-break-after:avoid;break-after:avoid}.sec>h2 i{font-style:normal;flex:none;width:26px;height:26px;border-radius:5px;background:#1f4d1c;color:#fff;font-size:10pt;display:inline-flex;align-items:center;justify-content:center}.sec>h2::after{content:"";flex:1;border-top:1px solid #d5d5d5;margin-left:4px}
.body>*:first-child{margin-top:0}.body>*:last-child{margin-bottom:0}.body p{margin:0 0 9px}.body h3,.body h4{font:800 12pt 'Work Sans',Arial,sans-serif;margin:16px 0 2px;page-break-after:avoid;break-after:avoid}.body h4{font-size:9pt;letter-spacing:.12em;text-transform:uppercase;color:#5b5346}
.body ul,.body ol{margin:0 0 9px;padding-left:22px}.body li{margin:3px 0}
.green .body{background:#eef4ec;border:1px solid #c9dcc5;border-radius:6px;padding:12px 18px}.amber .body{background:#fdf6e3;border:1px solid #ecdcae;border-radius:6px;padding:12px 18px}
.body blockquote{margin:0 0 9px;padding:0 0 0 14px;border-left:3px solid #e9d8a6;font-style:italic;color:#555}.body blockquote p{margin:0}
.lbl-Ask{color:#1f4d1c}.lbl-Answer{color:#5b5346;font:600 9.5pt 'Work Sans',Arial,sans-serif}
.body table{width:100%;border-collapse:collapse;margin:0 0 10px}.body th,.body td{border:1px solid #d9d9d9;padding:8px 12px;vertical-align:top;text-align:left}.body th{font:700 8pt 'Work Sans',Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#5b5346;background:#f6f5f2}.body td:first-child{font-weight:700;width:30%}.body tr{page-break-inside:avoid;break-inside:avoid}
.fig{display:block;text-align:center;margin:6px 0 4px;page-break-inside:avoid;break-inside:avoid}.fig img,.fig svg{max-width:min(100%,430px);max-height:105mm;height:auto;border:1px solid #333;padding:6px;background:#fff}.fig svg{border:0}.fig .cap{display:block;font-style:italic;color:#666;font-size:10pt;margin-top:6px}
p:has(.fig)+p:has(>em:only-child){text-align:center;color:#666;font-size:10pt}
pre{white-space:pre-wrap;font-size:9pt;background:#f6f5f2;padding:8px;border-radius:4px}
@media screen and (max-width:520px){.row{grid-template-columns:1fr;gap:8px}h1{font-size:17pt}}`;

/** Builds the lesson-notes sheet from sections already rendered to HTML. */
export function notesHtml(title: string, meta: NotesMeta, sections: { title: string; kind: NoteSection['kind']; html: string }[]) {
  const item = (label: string, value: string) => `<div><small>${label}</small>${text(value)}</div>`;
  const pairRow = (a: [string, string], b: [string, string]) => a[1].trim() || b[1].trim() ? `<div class="row">${item(...a)}${item(...b)}</div>` : '';
  const card = [
    pairRow(['SUBJECT', meta.subject], ['GRADE', meta.grade]), pairRow(['TOPIC', meta.topic], ['SUB-TOPIC', meta.subTopic]),
    meta.competences.trim() ? `<div class="row one">${item('SPECIFIC COMPETENCES', meta.competences)}</div>` : '', pairRow(['DATE', meta.date], ['TEACHER', meta.teacher]),
  ].join('');
  let number = 0;
  const parts = sections.map(section => {
    const html = section.html.replace(/<strong>(Ask|Answer):<\/strong>/g, '<strong class="lbl-$1">$1:</strong>');
    if (!section.title) return `<section class="sec"><div class="body">${html}</div></section>`;
    number += 1;
    return `<section class="sec ${section.kind}"><h2><i>${number}</i>${esc(section.title)}</h2><div class="body">${html}</div></section>`;
  }).join('');
  const footer = ['Lesson notes', meta.subject, meta.grade].filter(part => part.trim()).join(' · ');
  const body = `<div class="sheet"><div class="top"><span>${esc(meta.school)}</span><b>LESSON NOTES</b></div><h1>${esc(title)}</h1>${card ? `<div class="card">${card}</div>` : ''}${parts}</div>`;
  return pageHtml(body, notesCss(footer));
}
