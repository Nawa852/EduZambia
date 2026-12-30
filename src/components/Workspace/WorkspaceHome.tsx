import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Plus, Search, FileText, FolderOpen, Layers, ClipboardCheck, BookOpen, BarChart3, CalendarDays, ListChecks, Shapes, MessageCircle, ArrowLeft, Loader2, Upload, ChevronRight, Pencil, Users } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/components/Auth/AuthProvider';
import { canCreateForRole, type CreationKind } from '@/lib/workspaceCreation';
import { notePreview, listNotes, listFolders, createFolder, updateNote, deleteNote, type NoteFolder, type WorkspaceNote } from '@/lib/notesWorkspace';
import { parseStudySet, recallCounts } from '@/lib/studySets';
import { AssignedToMe, ClassStudyProgress } from './StudySetAssignments';
import WorkspaceApps from './WorkspaceApps';
import ExploreSimulation, { type SimulationKind } from './ExploreSimulation';
import ExploreVideos from './ExploreVideos';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import GeneratedDocument from './GeneratedDocument';
import ResultsAnalysis from './ResultsAnalysis';
import ResultsWorkspace from '@/components/Academic/ResultsWorkspace';
import TeacherTeachHub from '@/components/Teacher/TeacherTeachHub';
import TeacherTeams from '@/components/Teacher/TeacherTeams';
import TeacherStartHere from '@/components/Teacher/TeacherStartHere';
import MyTimetable from './MyTimetable';
import HomeOverview from './HomeOverview';
import AccountMenu from './AccountMenu';
import SourceCreationWorkspace from './SourceCreationWorkspace';
import PastPaperSearch from './PastPaperSearch';
import { parseCreationDraft, parseLessonSet } from '@/lib/sourceCreation';
import TeacherDocumentEditor from '@/components/Teacher/TeacherDocumentEditor';
import { documentKind } from '@/lib/teacherWorkspace';
import TeacherToolCatalogue from '@/components/Teacher/TeacherToolCatalogue';

const LessonPlan = lazy(() => import('@/pages/TeacherLessonPlanPage'));
const Scheme = lazy(() => import('@/pages/SchemeOfWorkPage'));
const Notes = lazy(() => import('@/pages/NotesWorkspacePage'));
const StudyRoom = lazy(() => import('@/pages/StudyRoomPage'));
const Library = lazy(() => import('@/pages/SharedLibraryPage'));
const Tutor = lazy(() => import('@/pages/BrightSphereWorkplacePage'));
const TermFile = lazy(() => import('@/components/Teacher/TeacherTermFile'));
const Classes = lazy(() => import('@/components/Teacher/ClassManager'));
const Students = lazy(() => import('@/pages/teacher/TeacherStudentsPage'));
const Grading = lazy(() => import('@/components/Teacher/TeacherGradingQueue'));
const JoinClass = lazy(() => import('./JoinClass'));
const AssessmentRegister=lazy(()=>import('@/components/Teacher/TeacherAssessmentRegister'));
const Syllabus=lazy(()=>import('@/components/Teacher/TeacherSyllabus'));
const QuestionBank = lazy(() => import('./QuestionBank'));
const Timetable = lazy(() => import('@/components/Teacher/TeacherTimetable'));

const options = [
  { id: 'upload', title: 'Study set', subtitle: 'Upload a source, then study it', icon: Upload },
  { id: 'assessment', title: 'Assessment', subtitle: 'Tests, exams and marking keys', icon: ClipboardCheck },
  { id: 'notes', title: 'Lesson notes', subtitle: 'Topic explanations and examples', icon: BookOpen },
  { id: 'activities', title: 'Activity sheet', subtitle: 'Tasks and learner answer spaces', icon: ListChecks },
  { id: 'pictures', title: 'Picture worksheet', subtitle: 'Early-childhood pictograph activities', icon: Shapes },
  { id: 'lesson-plan', title: 'Lesson plan', subtitle: 'Curriculum → lesson → editable plan', icon: FileText },
  { id: 'scheme', title: 'Scheme of work', subtitle: 'A term planned from your syllabus', icon: CalendarDays },
  { id: 'forecast', title: 'Weekly forecast', subtitle: 'A week of teaching activities', icon: CalendarDays },
  { id: 'record', title: 'Record of work', subtitle: 'An editable teaching record', icon: Pencil },
  { id: 'results', title: 'Results analysis', subtitle: 'Marks, rankings and report cards', icon: BarChart3 },
  { id: 'term-file', title: 'My Term File', subtitle: 'Your schemes, forecasts and plans together', icon: FolderOpen },
  { id: 'timetable', title: 'Timetable', subtitle: 'Your periods, class by class', icon: CalendarDays },
  { id: 'question-bank', title: 'Question bank', subtitle: 'Past papers, Q&A and flashcards', icon: ListChecks },
  { id: 'flashcards', title: 'Flashcards', subtitle: 'Create and review a card deck', icon: Layers },
  { id: 'tutor', title: 'Ask your tutor', subtitle: 'Work through a question', icon: MessageCircle },
];
type Recent = WorkspaceNote;

export default function WorkspaceHome({ role, userName }: { role: string; userName: string }) {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const view = params.get('view') || 'study-sets';
  const legacyTools: Record<string,string> = { 'lesson-plans':'lesson-plan', 'scheme-of-work':'scheme', 'test-generator':'assessment', 'analytics':'results', 'gradebook':'results', 'library':'library' };
  const initialTool = params.get('create') || legacyTools[params.get('tab') || ''] || null;
  const [open, setOpen] = useState(!!initialTool);
  const [tool, setTool] = useState<string | null>(initialTool);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [selected, setSelected] = useState<Recent | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [folders,setFolders] = useState<NoteFolder[]>([]);
  const [folderId,setFolderId] = useState<string | null>(null);
  const [foldersOpen,setFoldersOpen] = useState(false);
  const [folderName,setFolderName] = useState('');
  const [sort,setSort] = useState('recent');
  const [simulation,setSimulation] = useState<SimulationKind | null>(null);
  const [source,setSource] = useState('');
  const [studyMode,setStudyMode] = useState<'upload'|'paste'|'record'>('paste');
  const isTeacher = ['teacher','institution','school_admin'].includes(role);
  const load = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true); setError(false);
    try {
      const [notes,dirs] = await Promise.all([listNotes(),listFolders()]);
      setRecent(notes.filter(n=>!n.tags?.includes('solve-history')&&!n.tags?.includes('teacher-timetable')&&!n.tags?.includes('sba-register')&&!n.tags?.includes('teaching-setup')));setFolders(dirs);
    } catch { setError(true); } finally { setLoading(false); }
  }, [user]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (params.has('create')) { setTool(params.get('create') || null); setOpen(true); } }, [params]);
  const close = () => { setOpen(false); setTool(null); const next = new URLSearchParams(params); next.delete('create'); next.delete('tab'); setParams(next,{replace:true}); void load(); };
  const start = () => { setSource(''); setTool('source-first'); setOpen(true); };
  const allowed = options.filter(option => canCreateForRole(role,option.id));
  const visible = recent.filter(n => (n.title || 'Untitled').toLowerCase().includes(query.toLowerCase()) && (!folderId || n.folder_id===folderId)).sort((a,b)=>sort==='name'?(a.title||'').localeCompare(b.title||''):b.updated_at.localeCompare(a.updated_at));
  const title = options.find(option => option.id === tool)?.title || ({classes: 'My classes', students: 'Students & parents', grading: 'Grading queue'}[tool || ''] || (tool === 'source-first' ? 'Source-first creation' : tool === 'library' ? 'Materials' : tool === 'saved-notes' ? 'My notes' : 'Create something new'));
  const supportedDocument = tool && ['assessment','notes','activities','pictures','forecast','record','content-map','analysis-grid','work-plan'].includes(tool);
  const openTool = (id: string | null) => { setSource(''); setTool(id); setOpen(true); };
  const changeView = (id: string) => setParams(previous => { const next = new URLSearchParams(previous); if (id === 'home') next.delete('view'); else next.set('view', id); next.delete('section'); next.delete('create'); return next; });
  return <div className="mx-auto max-w-4xl space-y-6 pb-8">
    {view !== 'solve' && <div className="flex items-center justify-between gap-3 pb-3 pt-2 lg:pt-0"><Button variant="outline" className="rounded-full h-11 gap-2 px-4 text-base font-semibold bg-card" onClick={()=>setFoldersOpen(true)}><FolderOpen className="h-5 w-5 text-warning" />{folders.find(f=>f.id===folderId)?.name || 'Folders'}</Button><AccountMenu large className="lg:hidden" /></div>}
    {view === 'solve' ? <Suspense fallback={<div role="status" aria-label="Loading Solve" className="py-12 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>}><Tutor compact /></Suspense> : <>
    {view === 'study-sets' && !folderId && <HomeOverview teacher={isTeacher} userName={userName} lastPlan={recent.find(n=>documentKind(n)==='lesson-plan')?.title} onTool={openTool} onView={changeView} />}
    {isTeacher&&view==='study-sets'&&!folderId&&<><TeacherStartHere notes={recent} onTool={openTool} onOpen={setSelected} /><MyTimetable teacher quiet /></>}
    {isTeacher&&view==='study-sets'&&!folderId&&<section className="space-y-3"><h2 className="text-xl font-semibold">Your packages & drafts</h2>{recent.filter(n=>n.tags.some(t=>['study-set','lesson-set','creation-session'].includes(t))).map(n=><Button key={n.id} variant="outline" className="w-full h-auto py-4 justify-between whitespace-normal text-left" onClick={()=>setSelected(n)}>{n.title}<ChevronRight className="h-4 w-4 shrink-0" /></Button>)}{!recent.some(n=>n.tags.some(t=>['study-set','lesson-set','creation-session'].includes(t)))&&<p className="text-sm text-muted-foreground">Add sources with Plus to create your first package.</p>}</section>}
    {isTeacher&&view==='study-sets'&&!folderId&&<ExploreVideos onStudy={text=>{setSource(text);setTool('source-first');setOpen(true);}} />}
    {isTeacher&&view==='create'&&<TeacherToolCatalogue creation onSelect={openTool} />}
    {view === 'apps' ? <WorkspaceApps tools={allowed.filter(option=>!['upload','tutor'].includes(option.id))} onTool={openTool} onSimulation={setSimulation} /> : isTeacher ? ((view==='documents'||!!folderId)?<><TeacherTeachHub notes={folderId?recent.filter(n=>n.folder_id===folderId):recent} unfiled={recent.filter(n=>!n.folder_id).length} onOpen={setSelected} onTool={openTool} onFolders={()=>setFoldersOpen(true)} />{!folderId&&<TeacherTeams notes={recent} onCopied={()=>void load()} />}</>:view==='classes'?<div className="space-y-5"><Button variant="outline" className="rounded-full gap-2 w-full" onClick={()=>openTool('results')}><BarChart3 className="h-4 w-4"/>Enter & submit school results</Button><Suspense fallback={<Loader2 className="h-5 w-5 animate-spin mx-auto" />}><Classes /></Suspense><ClassStudyProgress /></div>:null) : <section className="space-y-5"><div className="grid grid-cols-3 gap-2"><Button className="bg-brand-gradient rounded-2xl h-12 gap-2" onClick={()=>{setStudyMode('upload');openTool('upload');}}><Upload className="h-5 w-5" />Upload</Button><Button variant="outline" className="rounded-2xl h-12 gap-2 bg-card" onClick={()=>{setStudyMode('paste');openTool('upload');}}><FileText className="h-5 w-5 text-primary" />Paste</Button><Button variant="outline" className="rounded-2xl h-12 gap-2 bg-card" onClick={()=>{setStudyMode('record');openTool('upload');}}><MessageCircle className="h-5 w-5 text-primary" />Record</Button></div>{!folderId&&<MyTimetable quiet />}{!folderId&&<AssignedToMe onOpen={note=>setSelected(note)} />}{!folderId&&<ExploreVideos onStudy={text=>{setSource(text);setStudyMode('paste');setTool('upload');setOpen(true);}} />}<div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold flex items-center gap-2"><span aria-hidden="true">📚</span>{folderId?folders.find(f=>f.id===folderId)?.name:'All Study Sets'}</h2><DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="rounded-full">↕ Sort</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem onClick={()=>setSort('recent')}>Recently updated</DropdownMenuItem><DropdownMenuItem onClick={()=>setSort('name')}>Name A–Z</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div>
      {!!recent.length && <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search workspace" placeholder="Search your workspace" className="pl-9" /></div>}
      {loading ? <div className="py-8 flex items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div> : error ? <div role="alert" className="py-8 text-center space-y-3"><p>Could not load your workspace.</p><Button variant="outline" onClick={load}>Retry</Button></div> : !visible.length ? <div className="py-10 text-center space-y-4"><div className="mx-auto text-5xl py-4" aria-hidden="true">📚</div><h3 className="text-xl font-medium">{query?'No matching study sets':'Your first study set starts here'}</h3><Button variant="outline" onClick={start}><Plus className="mr-2 h-4 w-4" />Create new</Button></div> : <div className="grid gap-5 sm:grid-cols-2">{visible.map(n=>{const set=parseStudySet(n.content);const counts=set?recallCounts(set):null;return <article key={n.id} className="home-card overflow-hidden"><div className="flex items-center border-b border-border p-5"><Button variant="ghost" onClick={()=>setSelected(n)} className="flex-1 min-w-0 h-auto justify-start text-left whitespace-normal p-0 text-xl font-semibold">{n.title}</Button><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Options for ${n.title}`}>•••</Button></DropdownMenuTrigger><DropdownMenuContent>{folders.map(f=><DropdownMenuItem key={f.id} onClick={async()=>{try{await updateNote(n.id,{folder_id:f.id});void load();}catch{toast.error('Could not move set');}}}>Move to {f.name}</DropdownMenuItem>)}<DropdownMenuItem onClick={async()=>{try{await updateNote(n.id,{folder_id:null});void load();}catch{toast.error('Could not move set');}}}>Remove from folder</DropdownMenuItem><DropdownMenuItem className="text-destructive" onClick={async()=>{if(!window.confirm(`Delete ${n.title}?`))return;try{await deleteNote(n.id);void load();}catch{toast.error('Could not delete');}}}>Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div><Button variant="ghost" onClick={()=>setSelected(n)} className="h-auto w-full items-start flex-col whitespace-normal p-5 text-left gap-3">{counts?Object.entries(counts).map(([r,count])=><span key={r} className="flex gap-3 items-center w-full"><span className="border border-border rounded-lg w-12 py-1 text-center">{count}</span><span className={`recall-${r} rounded-lg px-3 py-1 capitalize flex-1`}>{r}</span></span>):<span className="text-sm font-normal text-muted-foreground line-clamp-4">{notePreview(n.content,220)}</span>}</Button><div className="border-t border-border px-5 py-3 flex items-center justify-between"><span className="text-xs text-muted-foreground">{new Date(n.updated_at).toLocaleDateString()}</span><Button variant="ghost" onClick={()=>setSelected(n)} className="gap-2"><span aria-hidden="true">{set?'📚 💬 🧩 ✍️ 🤖 🎧':'📝'}</span>Open</Button></div></article>;})}</div>}
    </section>}
    <div className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))] inset-x-5 lg:bottom-8 lg:inset-x-8 z-30 flex justify-between pointer-events-none"><Button size="icon" variant="secondary" className="pointer-events-auto h-12 w-12 rounded-full shadow-high border border-border" aria-label="Search workspace" title="Search" onClick={()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',metaKey:true}))}><Search className="h-5 w-5" /></Button><Button size="icon" className="pointer-events-auto bg-brand-gradient h-16 w-16 rounded-full" aria-label="Create new" title="Create new" onClick={start}><Plus className="h-8 w-8" /></Button></div>
    </>}
    <Dialog open={open} onOpenChange={value=>{if(!value)close();}}><DialogContent className={tool ? `${isTeacher?'teacher-workspace':''} creation-workspace max-w-5xl w-[calc(100%-1rem)] h-[92dvh] flex flex-col p-0 gap-0` : `${isTeacher?'teacher-workspace':''} creation-workspace max-w-xl max-h-[90dvh] overflow-y-auto`}><DialogHeader className={tool?'border-b border-border px-5 py-4 shrink-0':'pr-8'}><DialogTitle className="flex items-center gap-2 pr-6">{tool && <Button variant="ghost" size="icon" aria-label="Back to create menu" onClick={()=>setTool(null)}><ArrowLeft className="h-4 w-4" /></Button>}{title}</DialogTitle><DialogDescription>{tool ? 'Synapse workspace' : isTeacher ? 'What would you like to prepare?' : 'What would you like to study?'}</DialogDescription></DialogHeader>
      {!tool ? isTeacher?<TeacherToolCatalogue creation onSelect={setTool} />:<div className="grid gap-1">{allowed.map(option=><Button key={option.id} variant="ghost" onClick={()=>setTool(option.id)} className="h-auto min-h-16 w-full justify-start gap-3 px-3 py-3 whitespace-normal text-left"><span className="h-10 w-10 grid place-items-center rounded-lg bg-secondary shrink-0"><option.icon className="h-5 w-5 text-primary" /></span><span className="flex-1 min-w-0"><span className="block font-medium">{option.title}</span><span className="block font-normal text-xs text-muted-foreground mt-1">{option.subtitle}</span></span><ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" /></Button>)}</div> : <div className="overflow-y-auto min-h-0 flex-1 p-4 sm:p-6"><Suspense fallback={<Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}>
        {tool==='source-first'?<SourceCreationWorkspace teacher={isTeacher} initialSource={source} onSaved={()=>void load()} />:!canCreateForRole(role,tool) ? <p>This tool is available to teachers.</p> : tool==='syllabus'?<Syllabus onContinue={(kind,text)=>{setSource(text);setTool(kind);}} />:tool==='sba'?<AssessmentRegister />:tool==='question-bank'?<PastPaperSearch onSelect={(items)=>{setSource(items.map(s=>s.text).join('\n\n'));setTool('source-first');}} />:tool==='join-class' ? <JoinClass /> : tool==='timetable' ? <div className="space-y-8"><MyTimetable teacher /><Timetable onContinue={text=>{setSource(text);setTool('forecast');}} /></div> : supportedDocument ? <GeneratedDocument key={`${tool}-${source}`} kind={tool as CreationKind} initialSource={source} /> : tool==='term-file' ? <TermFile onContinue={(kind,text) => {setSource(text);setTool(kind);}} /> : tool==='classes' ? <Classes /> : tool==='students' ? <Students compact /> : tool==='grading' ? <Grading /> : tool==='results' ? <div className="space-y-6"><ResultsWorkspace mode="teacher" /><details className="home-card p-5"><summary className="cursor-pointer font-semibold">Private CSV analysis & draft report cards</summary><div className="pt-5"><ResultsAnalysis /></div></details></div> : tool==='lesson-plan' ? <GeneratedDocument kind="lesson-plan" initialSource={source} /> : tool==='scheme' ? <Scheme /> : tool==='upload' ? <StudyRoom initialMode={studyMode} initialSource={source} onSaved={()=>void load()} /> : tool==='library' ? <Library /> : tool==='saved-notes' ? <Notes /> : tool==='flashcards' ? <StudyRoom initialSource={source} onSaved={()=>void load()} /> : tool==='tutor' ? <Tutor compact /> : <p>Choose a creation type from the menu.</p>}
      </Suspense></div>}
    </DialogContent></Dialog>
    <Dialog open={!!selected} onOpenChange={value=>{if(!value){setSelected(null);void load();}}}><DialogContent className={`${isTeacher?'teacher-workspace':''} creation-workspace bg-background max-w-5xl w-[calc(100%-1rem)] h-[92dvh] flex flex-col`}><DialogHeader><DialogTitle className="break-words pr-6">{selected?.title}</DialogTitle><DialogDescription>Private workspace</DialogDescription></DialogHeader><div className="overflow-y-auto min-h-0 flex-1 text-sm leading-relaxed break-words">{selected&&(parseCreationDraft(selected.content)||parseLessonSet(selected.content)) ? <SourceCreationWorkspace key={selected.id} teacher={isTeacher} initialNote={selected} onSaved={()=>void load()} /> : selected&&isTeacher&&selected.tags.includes('workspace-document') ? (['assessment','notes','activities','pictures','forecast','record','lesson-plan','content-map','analysis-grid','work-plan'].includes(documentKind(selected)) ? <GeneratedDocument key={selected.id} kind={documentKind(selected) as CreationKind} initialNote={selected} /> : <TeacherDocumentEditor key={selected.id} note={selected} />) : selected&&parseStudySet(selected.content)?<Suspense fallback={<Loader2 className="animate-spin" />}><StudyRoom key={selected.id} initialSet={parseStudySet(selected.content) || undefined} noteId={selected.id} teacher={isTeacher} onSaved={()=>void load()} /></Suspense>:<div className="prose prose-sm dark:prose-invert max-w-none"><ReactMarkdown>{selected?.content || ''}</ReactMarkdown></div>}</div></DialogContent></Dialog>
    <Sheet open={foldersOpen} onOpenChange={setFoldersOpen}><SheetContent side="left" className="creation-workspace flex flex-col"><SheetHeader><SheetTitle>📁 Folders</SheetTitle><SheetDescription>Your study sets and documents</SheetDescription></SheetHeader><Button variant={!folderId?'secondary':'ghost'} onClick={()=>{setFolderId(null);setFoldersOpen(false);}} className="justify-between">📚 All Study Sets<span>{recent.length}</span></Button><div className="flex-1 overflow-y-auto">{folders.length?folders.map(f=><Button key={f.id} variant={folderId===f.id?'secondary':'ghost'} className="w-full justify-between" onClick={()=>{setFolderId(f.id);setFoldersOpen(false);}}>📁 {f.name}<span>{recent.filter(n=>n.folder_id===f.id).length}</span></Button>):<div className="text-center py-12"><span className="text-5xl" aria-hidden="true">📁</span><p className="mt-5 text-muted-foreground">No folders yet</p></div>}</div><Input aria-label="New folder name" placeholder="Folder name" value={folderName} onChange={e=>setFolderName(e.target.value)} /><Button disabled={!folderName.trim()} onClick={async()=>{try{await createFolder(folderName);setFolderName('');void load();toast.success('Folder created');}catch{toast.error('Could not create folder');}}}><Plus className="mr-2 h-4 w-4" />Create New Folder</Button></SheetContent></Sheet>
    <Dialog open={!!simulation} onOpenChange={v=>{if(!v)setSimulation(null);}}><DialogContent className="creation-workspace max-w-4xl max-h-[92dvh] overflow-y-auto"><DialogHeader><DialogTitle>Explore</DialogTitle><DialogDescription>Learning simulation</DialogDescription></DialogHeader>{simulation&&<ExploreSimulation kind={simulation} onStudy={text=>{setSimulation(null);setSource(text);setTool('upload');setOpen(true);}} />}</DialogContent></Dialog>
  </div>;
}