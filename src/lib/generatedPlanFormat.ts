import { lessonPlanHtml, type LessonPlanDocument } from './documentFormats';

/** Convert the editable Markdown plan's rendered document into the supplied print format. */
export function generatedPlanHtml(rendered: string, meta: Partial<LessonPlanDocument> & { crest: string }) {
  const doc = new DOMParser().parseFromString(rendered, 'text/html');
  const sections: Record<string, string> = {};
  let key = '';
  for (const node of Array.from(doc.body.children)) {
    if (/^H[1-6]$/.test(node.tagName)) { key = (node.textContent || '').toLowerCase().replace(/[^a-z ]/g, '').trim(); }
    else if (key && node.tagName !== 'TABLE') sections[key] = [sections[key], node.textContent?.trim()].filter(Boolean).join('\n');
  }
  const fields: Record<string, string> = {};
  const rows: LessonPlanDocument['rows'] = [];
  for (const table of Array.from(doc.querySelectorAll('table'))) {
    const trs = Array.from(table.querySelectorAll('tr'));
    const heads = Array.from(trs[0]?.querySelectorAll('th,td') ?? []).map(cell => (cell.textContent || '').toLowerCase());
    const teacher = heads.findIndex(head => /teacher.*activ/.test(head));
    const learner = heads.findIndex(head => /learner|pupil/.test(head));
    if (teacher >= 0 && learner >= 0) {
      for (const tr of trs.slice(1)) {
        const cells = Array.from(tr.querySelectorAll('td')).map(cell => cell.textContent || '');
        rows.push({ content: cells[0] || '', teacher: cells[teacher] || '', learners: cells[learner] || '', method: cells[heads.findIndex(head => /method/.test(head))] || '' });
      }
    } else {
      for (const tr of trs) {
        const cells = Array.from(tr.querySelectorAll('td')).map(cell => cell.textContent || '');
        for (let index = 0; index + 1 < cells.length; index += 2) fields[cells[index].toLowerCase().replace(/[^a-z ]/g, '').trim()] = cells[index + 1];
      }
    }
  }
  const take = (...keys: string[]) => keys.map(k => sections[k] || fields[k]).find(Boolean) || '';
  return lessonPlanHtml({
    crest: meta.crest, teacher: meta.teacher || take('name', 'teacher'), school: meta.school || take('school'), grade: meta.grade || take('grade'), subject: meta.subject || take('subject'), date: meta.date || take('date'), time: take('time'), duration: meta.duration || take('duration'), pupils: take('no of pupils'),
    topic: take('topic'), subTopic: take('sub topic', 'subtopic'), outcomes: [take('learning outcomes')].filter(Boolean), objective: take('learning objective', 'specific competences'), goal: take('lesson goal'), rationale: take('rationale'), prerequisite: take('prerequisite knowledge', 'prior knowledge'), references: take('references'), textbookReferences: take('textbook references'), teachingAids: take('teaching aids', 'teaching and learning materialsresources'), rows, homework: take('homework'), evaluation: '',
  });
}
