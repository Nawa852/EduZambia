import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Plus, Search, FileText, FolderOpen, Layers, ClipboardCheck, BookOpen, BarChart3, CalendarDays, ListChecks, Shapes, MessageCircle, ArrowLeft, Loader2, Upload, ChevronRight, Pencil } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/components/Auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { canCreateForRole, type CreationKind } from '@/lib/workspaceCreation';
import { notePreview } from '@/lib/notesWorkspace';
import GeneratedDocument from './GeneratedDocument';
import ResultsAnalysis from './ResultsAnalysis';

const LessonPlan = lazy(() => import('@/pages/TeacherLessonPlanPage'));
const Scheme = lazy(() => import('@/pages/SchemeOfWorkPage'));
const Notes = lazy(() => import('@/pages/NotesWorkspacePage'));
const StudyRoom = lazy(() => import('@/pages/StudyRoomPage'));
const Library = lazy(() => import('@/pages/SharedLibraryPage'));
const Tutor = lazy(() => import('@/pages/BrightSphereWorkplacePage'));
const Flashcards = lazy(() => import('@/pages/AIFlashcardPage'));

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
  { id: 'flashcards', title: 'Flashcards', subtitle: 'Create and review a card deck', icon: Layers },
  { id: 'tutor', title: 'Ask your tutor', subtitle: 'Work through a question', icon: MessageCircle },
];
type Recent = { id: string; title: string; content: string; updated_at: string };

export default function WorkspaceHome({ role, userName }: { role: string; userName: string }) {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const legacyTools: Record<string,string> = { 'lesson-plans':'lesson-plan', 'scheme-of-work':'scheme', 'test-generator':'assessment', 'analytics':'results', 'gradebook':'results', 'library':'library' };
  const initialTool = params.get('create') || legacyTools[params.get('tab') || ''] || null;
  const [open, setOpen] = useState(!!initialTool);
  const [tool, setTool] = useState<string | null>(initialTool);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [selected, setSelected] = useState<Recent | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const isTeacher = ['teacher','institution','school_admin'].includes(role);
  const load = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true); setError(false);
    try {
      const { data, error } = await supabase.from('student_notes').select('id,title,content,updated_at').eq('user_id',user.id).eq('is_archived',false).order('updated_at',{ascending:false}).limit(40);
      if (error) throw error;
      setRecent((data ?? []).map(n => ({...n,title:n.title || 'Untitled'})));
    } catch { setError(true); } finally { setLoading(false); }
  }, [user]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (params.has('create')) { setTool(params.get('create') || null); setOpen(true); } }, [params]);
  const close = () => { setOpen(false); setTool(null); const next = new URLSearchParams(params); next.delete('create'); next.delete('tab'); setParams(next,{replace:true}); void load(); };
  const start = () => { setTool(null); setOpen(true); };
  const allowed = options.filter(option => canCreateForRole(role,option.id));
  const visible = recent.filter(n => n.title.toLowerCase().includes(query.toLowerCase()));
  const title = options.find(option => option.id === tool)?.title || (tool === 'library' ? 'Materials' : tool === 'saved-notes' ? 'My notes' : 'Create something new');
  const supportedDocument = tool && ['assessment','notes','activities','pictures','forecast','record'].includes(tool);
  return <div className="mx-auto max-w-5xl space-y-8 pb-8">
    <header className="flex items-start justify-between gap-4 pt-3"><div className="min-w-0"><p className="text-sm text-muted-foreground mb-2">{isTeacher ? 'Your teaching workspace' : 'Your learning workspace'}</p><h1 className="text-3xl font-semibold leading-tight break-words">Hi, {userName.split(' ')[0]}.</h1></div><Button size="icon" className="h-12 w-12 shrink-0 rounded-full" aria-label="Create new" title="Create new" onClick={start}><Plus className="h-6 w-6" /></Button></header>
    <div className="flex flex-wrap gap-2 border-b border-border pb-5"><Button variant="secondary" onClick={()=>{setTool('library');setOpen(true);}}><FolderOpen className="mr-2 h-4 w-4" />Materials</Button><Button variant="ghost" onClick={()=>{setTool('saved-notes');setOpen(true);}}><BookOpen className="mr-2 h-4 w-4" />My notes</Button><Button variant="ghost" onClick={()=>{setTool('tutor');setOpen(true);}}><MessageCircle className="mr-2 h-4 w-4" />Tutor</Button></div>
    <section className="space-y-4"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Recent work</h2><span className="text-xs text-muted-foreground">{recent.length} documents</span></div>
      {!!recent.length && <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search workspace" placeholder="Search your workspace" className="pl-9" /></div>}
      {loading ? <div className="py-8 flex items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div> : error ? <div role="alert" className="py-8 text-center space-y-3"><p>Could not load your workspace.</p><Button variant="outline" onClick={load}>Retry</Button></div> : !visible.length ? <div className="py-10 text-center space-y-4"><div className="mx-auto h-16 w-16 rounded-full bg-secondary grid place-items-center"><BookOpen className="h-7 w-7 text-primary" /></div><h3 className="text-xl font-medium">{query ? 'No matching documents' : isTeacher ? 'A fresh page for your next lesson' : 'A fresh page for your next idea'}</h3><Button variant="outline" onClick={start}><Plus className="mr-2 h-4 w-4" />Create new</Button></div> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{visible.map(n=><Button key={n.id} variant="outline" onClick={()=>setSelected(n)} className="h-36 w-full flex-col items-start justify-start gap-2 p-4 whitespace-normal text-left rounded-lg"><FileText className="h-5 w-5 text-primary shrink-0" /><span className="font-medium line-clamp-2 break-words">{n.title}</span><span className="text-xs font-normal text-muted-foreground line-clamp-2 break-words">{notePreview(n.content,110)}</span><span className="text-xs font-normal text-muted-foreground mt-auto">{new Date(n.updated_at).toLocaleDateString()}</span></Button>)}</div>}
    </section>
    <Dialog open={open} onOpenChange={value=>{if(!value)close();}}><DialogContent className={tool ? 'max-w-5xl w-[calc(100%-1rem)] h-[92dvh] flex flex-col p-0 gap-0' : 'max-w-xl max-h-[90dvh] overflow-y-auto'}><DialogHeader className={tool?'border-b border-border px-5 py-4 shrink-0':'pr-8'}><DialogTitle className="flex items-center gap-2 pr-6">{tool && <Button variant="ghost" size="icon" aria-label="Back to create menu" onClick={()=>setTool(null)}><ArrowLeft className="h-4 w-4" /></Button>}{title}</DialogTitle><DialogDescription>{tool ? 'Synapse workspace' : isTeacher ? 'What would you like to prepare?' : 'What would you like to study?'}</DialogDescription></DialogHeader>
      {!tool ? <div className="grid gap-1">{allowed.map(option=><Button key={option.id} variant="ghost" onClick={()=>setTool(option.id)} className="h-auto min-h-16 w-full justify-start gap-3 px-3 py-3 whitespace-normal text-left"><span className="h-10 w-10 grid place-items-center rounded-lg bg-secondary shrink-0"><option.icon className="h-5 w-5 text-primary" /></span><span className="flex-1 min-w-0"><span className="block font-medium">{option.title}</span><span className="block font-normal text-xs text-muted-foreground mt-1">{option.subtitle}</span></span><ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" /></Button>)}</div> : <div className="overflow-y-auto min-h-0 flex-1 p-4 sm:p-6"><Suspense fallback={<Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}>
        {!canCreateForRole(role,tool) ? <p>This tool is available to teachers.</p> : supportedDocument ? <GeneratedDocument key={tool} kind={tool as CreationKind} /> : tool==='results' ? <ResultsAnalysis /> : tool==='lesson-plan' ? <LessonPlan /> : tool==='scheme' ? <Scheme /> : tool==='upload' ? <StudyRoom /> : tool==='library' ? <Library /> : tool==='saved-notes' ? <Notes /> : tool==='flashcards' ? <Flashcards /> : tool==='tutor' ? <Tutor /> : <p>Choose a creation type from the menu.</p>}
      </Suspense></div>}
    </DialogContent></Dialog>
    <Dialog open={!!selected} onOpenChange={value=>{if(!value)setSelected(null);}}><DialogContent className="max-w-3xl max-h-[85dvh] flex flex-col"><DialogHeader><DialogTitle className="break-words pr-6">{selected?.title}</DialogTitle><DialogDescription>Saved in your private workspace</DialogDescription></DialogHeader><div className="overflow-y-auto min-h-0 whitespace-pre-wrap text-sm leading-relaxed break-words">{selected?.content}</div></DialogContent></Dialog>
  </div>;
}