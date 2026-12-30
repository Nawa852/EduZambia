import { test, expect } from '@playwright/test';
import { schemeColumns, schemeHtml, lessonPlanHtml, noteSections, notePictures, insertPicture, notesHtml, cellLines } from '../../src/lib/documentFormats';

const week = (wk: number, patch = {}) => ({ wk, topic: '3.1 World music', subTopic: '3.1.1 African music', specificOutcomes: '3.1.1.1 Demonstrate appreciation', content: 'Identifying styles; Describing styles', skills: 'Appreciation demonstrated', values: '', methods: 'Group work', materials: 'Drums', references: '', ...patch });
const scheme = { subject: 'Musical Arts', grade: 'Form 3', term: '1', year: '2027', curriculum: 'CBC', school: 'Demo', province: 'Western', district: 'Sikongo', classes: '', teacher: 'B. K.', tsNo: '', crest: 'crest.png', weeks: [week(1), week(13, { topic: 'End of term test', subTopic: '', specificOutcomes: '', content: '', skills: '', methods: '', materials: '' })] };

test('a new-curriculum scheme prints the nine sample columns, an old-curriculum scheme keeps knowledge, skill and values', () => {
  expect(schemeColumns('CBC').map(column => column.label)).toEqual(['WEEK', 'TOPIC', 'SUB-TOPIC', 'SPECIFIC COMPETENCES', 'LEARNING ACTIVITIES', 'EXPECTED STANDARD', 'TL/ METHODS', 'TL/ MATERIALS', 'REFERENCES']);
  expect(schemeColumns('OBC').map(column => column.label)).toEqual(['WEEK', 'TOPIC', 'SUB-TOPIC', 'SPECIFIC OUTCOMES', 'KNOWLEDGE', 'SKILL', 'VALUES', 'TL/ METHODS', 'TL/ MATERIALS', 'REFERENCES']);
});
test('a scheme has the cover page, bulleted activities and a test week written across the row', () => {
  const html = schemeHtml(scheme);
  expect(html).toContain('REPUBLIC OF ZAMBIA'); expect(html).toContain('Scheme of Work'); expect(html).toContain('Prepared by'); expect(html).toContain('Checked by');
  expect(html).toContain('• Identifying styles<br>• Describing styles');
  expect(html).toContain('<td class="event" colspan="8">END OF TERM TEST</td>');
  expect(html).toContain('Form 3'); expect(html).not.toContain('Grade Form 3');
  expect(cellLines('• a\n- b; 3. c')).toEqual(['a', 'b', 'c']);
});
test('a lesson plan prints the sample header, the four lesson-development columns and both evaluation spaces', () => {
  const html = lessonPlanHtml({ crest: 'crest.png', teacher: 'B <b>K</b>', school: 'Demo', grade: 'Grade 11', subject: 'Accounts', date: '', time: '', duration: '80', pupils: '', topic: 'Bank reconciliation', subTopic: '', outcomes: ['Explain differences', ''], rationale: 'Why', prerequisite: '', references: '', teachingAids: 'Chalk', rows: [{ content: 'Introduction', minutes: '8 mins', teacher: 'Ask', learners: 'Answer', method: 'Question & Answer' }, { content: 'Conclusion', teacher: '', learners: '' }], homework: '1. Explain', evaluation: '' });
  for (const part of ['MINISTRY OF EDUCATION', 'LESSON PLAN', 'NO. OF PUPILS:', 'LESSON DEVELOPMENT', "<th>CONTENT</th><th>TEACHER'S ACTIVITY</th><th>LEARNERS' ACTIVITY</th><th>METHOD</th>", "Learner's evaluation", "Teacher's evaluation", 'Homework:', '80 Minutes', 'INTRODUCTION<br>(8 mins)', '1. Explain differences']) expect(html).toContain(part);
  expect(html).toContain('B &lt;b&gt;K&lt;/b&gt;');
  expect(html).not.toContain('Prerequisite Knowledge'); expect(html).not.toContain('CONCLUSION');
});
test('lesson notes are split into numbered sections, with the objectives and summary boxed and the exit ticket highlighted', () => {
  const sections = noteSections('# Title\n\n## 1 Learning Objectives\n- a\n\n## **Starter**\n> story\n\n## Subject Matter\n```mermaid\n## not a heading\n```\n\n## Exit Ticket\nDo it');
  expect(sections.map(section => [section.title, section.kind])).toEqual([['Learning Objectives', 'green'], ['Starter', 'plain'], ['Subject Matter', 'plain'], ['Exit Ticket', 'amber']]);
  expect(sections[2].markdown).toContain('## not a heading');
  const html = notesHtml('Hormones', { school: 'Demo', subject: 'Biology', grade: 'Grade 11', topic: '', subTopic: '', competences: '', date: '30/12/2026', teacher: 'B. K.' }, sections.map(section => ({ ...section, html: '<p><strong>Ask:</strong> why?</p>' })));
  expect(html).toContain('LESSON NOTES'); expect(html).toContain('<i>4</i>Exit Ticket'); expect(html).toContain('class="lbl-Ask"');
  expect(html).toContain('Lesson notes · Biology · Grade 11'); expect(html).not.toContain('SUB-TOPIC');
});
test('pictures are added at the end of the main notes and only safe saved file names are read', () => {
  const body = '## Subject Matter\nText\n\n## Summary\n- x';
  expect(insertPicture(body, 'The [heart]', 'a1.jpg')).toBe('## Subject Matter\nText\n\n![The  heart](img:a1.jpg)\n\n## Summary\n- x');
  expect(insertPicture('Plain notes', '', 'a1.jpg')).toContain('![Diagram](img:a1.jpg)');
  const found = notePictures('![A](img:a1.jpg) ![B](img:../../other/secret.jpg) ![Glands](draw:labelled glands)');
  expect(found.files).toEqual(['a1.jpg']);
  expect(found.drawings).toEqual([{ caption: 'Glands', description: 'labelled glands', raw: '![Glands](draw:labelled glands)' }]);
});
