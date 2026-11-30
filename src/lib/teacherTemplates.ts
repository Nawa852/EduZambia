export const teacherToolDefinitions = [
  {id:'lesson-plan',title:'Lesson Plan',group:'Planning',symbol:'plan'},
  {id:'notes',title:'Lesson Notes',group:'Planning',symbol:'notes'},
  {id:'activities',title:'Activity Sheet',group:'Planning',symbol:'activity'},
  {id:'assessment',title:'Assessment',group:'Assessment',symbol:'test'},
  {id:'scheme',title:'Scheme of Work',group:'Planning',symbol:'scheme'},
  {id:'forecast',title:'Weekly Forecast',group:'Planning',symbol:'calendar'},
  {id:'record',title:'Records of Work',group:'Records',symbol:'record'},
  {id:'results',title:'Results Analysis',group:'Assessment',symbol:'results'},
  {id:'timetable',title:'Timetable',group:'Planning',symbol:'time'},
  {id:'content-map',title:'Content Map',group:'Planning',symbol:'map'},
  {id:'analysis-grid',title:'Analysis Grid',group:'Planning',symbol:'grid'},
  {id:'work-plan',title:'Individual Work Plan',group:'Records',symbol:'target'},
  {id:'sba',title:'School Based Assessment',group:'Assessment',symbol:'activity'},
  {id:'syllabus',title:'Syllabus',group:'Planning',symbol:'notes'},
];
export interface TeacherSetup {school:string;teacher:string;tsNo:string;department:string;subject:string;grade:string;duration:string;date:string;reading:string;detail:string;environment:string;exercise:boolean;homework:boolean;references:string;term:string;year:string;classes:string}
export function teacherTemplateInstructions(kind:string,setup:TeacherSetup) {
  const context=`School and teacher details: ${JSON.stringify(setup)}. Use only supplied syllabus scope. References must come exclusively from the teacher's references or supplied source evidence; never invent books, authors, modules, page numbers or competence codes. Unprovided dates, attendance, signatures and completed teaching remain blank. This is a reviewable school draft, not an official Ministry or ECZ-issued document.`;
  if(kind==='assessment')return `${context} Match the supplied Nzelu assessment structure exactly in Markdown: ${setup.school.toUpperCase() || 'SCHOOL NAME'} as the first heading; ${setup.subject.toUpperCase()} ASSESSMENT — ${setup.grade.toUpperCase()} as the second heading. Then list Duration, Total Marks, Candidate's Name, Examination Number, Class and Date with blank candidate fields. Add INSTRUCTIONS TO CANDIDATES, a FOR EXAMINER'S USE ONLY table with Section and Mark columns, then clearly labelled sections. Number every question sequentially, show marks beside every question and sub-question, provide answer spaces, and end with END OF EXAMINATION. The question-paper total and examiner-table total must equal the sum of all question marks. Put no answers in the learner paper. The separate markingKey must follow the same question numbering, allocate marks for each acceptable point, total the same marks, and allow equivalent correct answers. Keep school, teacher, TS number, subject and grade exactly as supplied; never invent an official ECZ paper number or endorsement.`;
  if(kind==='lesson-plan')return `${context} Match this layout: REPUBLIC OF ZAMBIA, MINISTRY OF EDUCATION, LESSON PLAN as separate headings; a two-column metadata table with NAME/DATE, SCHOOL/TIME, TS NO/DEPARTMENT, GRADE/DURATION, SUBJECT/NO. OF PUPILS; TOPIC and SUB TOPIC. Then separate Markdown headings and paragraphs in this order: Learning Activity, General Competences, Specific Competences, Lesson Goal, Rationale, Prior Knowledge, References, Learning Environment, Teaching and Learning Materials/Resources, Expected Standard. Then LESSON PROGRESSION table with exactly STAGES | TEACHER'S ACTIVITIES | LEARNERS' ACTIVITIES | ASSESSMENT CRITERIA. Include INTRODUCTION, LESSON DEVELOPMENT, ${setup.exercise?'EXERCISE/ASSESSMENT, ':''}${setup.homework?'HOMEWORK, ':''}CONCLUSION. Timed stages must sum to exactly ${setup.duration} minutes; homework has no classroom minutes. Leave LESSON EVALUATION as blank lines. Reading level: ${setup.reading}; detail: ${setup.detail}; environment: ${setup.environment}. A Natural environment means outdoors or a real community setting, not a computer laboratory. Use concrete Zambian activities, learner-centred group and independent work, measurable assessment criteria.`;
  if(kind==='content-map')return `${context} Create a content map table: Topic | Sub-topic | Outcomes/competences | Key concepts | Skills | Values | Learning activities | Resources | Assessment evidence. Cover supplied topics only.`;
  if(kind==='analysis-grid')return `${context} Create a ten-column syllabus analysis grid: Topic | Sub-topic | Outcomes | Content | Skills | Values | Teaching methods | Learning activities | Resources | Assessment. Keep source codes unchanged only when provided.`;
  if(kind==='work-plan')return `${context} Create an annual individual work plan with Performance area | Objective | Activities | Target | Timeframe | Evidence | Review. Calculate counts only from explicit timetable and school-calendar information; otherwise leave targets blank. Do not claim an exact Ministry performance-form replica.`;
  if(kind==='scheme')return `${context} Create a term scheme with Week | Topic | Sub-topic | Outcomes/competences | Content | Skills | Values | Learning activities | Resources/references | Assessment. Schedule only supplied topics. Leave breaks or tests unassigned unless requested. Use only the teacher-listed references.`;
  return context;
}

export function assessmentTemplateInstructions(setup: TeacherSetup, paperType: string, questions: string, totalMarks: string) {
  return `${teacherTemplateInstructions('assessment', setup)} Assessment type: ${paperType}. Create exactly ${questions} numbered questions worth exactly ${totalMarks} marks in total. Topic tests stay within the selected topic. Mock exams cover only the selected syllabus topics and include balanced sections with a complete marking key.`;
}