import { useState } from 'react';
import { BarChart3, BookOpen, ChevronDown, ChevronRight, ChevronUp, ClipboardCheck, FileText, Files, Megaphone, MessageCircle, MessagesSquare, Plus, Search, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { WorkspaceNote } from '@/lib/notesWorkspace';
import { documentKind, teacherDocuments } from '@/lib/teacherWorkspace';

const groups = [
  { id: 'lesson-plan', title: 'Lesson Plans', icon: FileText, tone: 'tone-green' },
  { id: 'assessment', title: 'Assessments', icon: ClipboardCheck, tone: 'tone-blue' },
  { id: 'scheme', title: 'Schemes of Work', icon: BookOpen, tone: 'tone-orange' },
  { id: 'other', title: 'Other documents', icon: Files, tone: 'tone-violet' },
];
const ago = (date: string) => { const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000); return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : new Date(date).toLocaleDateString(); };

export default function TeacherTeachHub({ notes, unfiled, onOpen, onTool, onFolders }: { notes: WorkspaceNote[]; unfiled: number; onOpen: (note: WorkspaceNote) => void; onTool: (tool: string) => void; onFolders: () => void }) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>('lesson-plan');
  const packages=notes.filter(n=>n.tags.some(t=>['study-set','lesson-set','creation-session'].includes(t))).filter(n=>(n.title||'').toLowerCase().includes(query.toLowerCase()));
  const documents = teacherDocuments(notes).filter(note => (note.title || '').toLowerCase().includes(query.toLowerCase()));
  const groupOf = (note: WorkspaceNote) => groups.some(g => g.id === documentKind(note)) ? documentKind(note) : 'other';
  const banner = 'h-auto w-full justify-start gap-4 rounded-[1.75rem] p-4 text-left whitespace-normal';
  const row = 'home-card h-auto w-full justify-start gap-4 px-4 py-3 text-left whitespace-normal';
  return <section aria-label="Teach" className="space-y-5">
    <div className="space-y-3">
      <Button variant="ghost" onClick={() => onTool('students')} className={`${banner} banner-violet`}><span className="home-icon tone-violet h-14 w-14"><MessageCircle className="h-6 w-6" /></span><span><span className="block text-xl font-bold">Message parents</span><span className="block text-sm text-muted-foreground font-normal">Send a class or private update</span></span></Button>
      <Button variant="ghost" onClick={() => onTool('classes')} className={`${banner} banner-blue`}><span className="home-icon tone-brand h-14 w-14"><UserPlus className="h-6 w-6" /></span><span><span className="block text-xl font-bold">Invite students</span><span className="block text-sm text-muted-foreground font-normal">Share a class join code</span></span></Button>
    </div>
    <h1 className="text-3xl font-bold">Documents</h1>
    <div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input aria-label="Search your documents" placeholder="Search your documents" value={query} onChange={e => setQuery(e.target.value)} className="h-12 rounded-full pl-11" /></div>
    <div className="space-y-2">
      {packages.map(note=><Button key={note.id} variant="outline" className="w-full h-auto py-4 justify-between whitespace-normal text-left" onClick={()=>onOpen(note)}>{note.title}<ChevronRight className="h-4 w-4 shrink-0" /></Button>)}
      {groups.map(group => { const items = documents.filter(note => groupOf(note) === group.id); if (group.id === 'other' && !items.length) return null; const isOpen = expanded === group.id; return <div key={group.id} className="home-card overflow-hidden">
        <Button variant="ghost" aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? null : group.id)} className="h-auto w-full justify-start gap-4 px-4 py-3 rounded-none"><span className={`home-icon ${group.tone} h-10 w-10`}><group.icon className="h-5 w-5" /></span><span className="flex-1 text-left text-lg font-bold">{group.title}</span><span className="font-semibold text-primary">{items.length}</span>{isOpen ? <ChevronUp className="h-5 w-5 text-primary" /> : <ChevronDown className="h-5 w-5 text-primary" />}</Button>
        {isOpen && (items.length ? items.map(note => <Button key={note.id} variant="ghost" onClick={() => onOpen(note)} className="h-auto w-full justify-start gap-3 rounded-none border-t border-border pl-[4.5rem] pr-4 py-3 text-left whitespace-normal"><span className="flex-1 min-w-0"><span className="block font-semibold break-words">{note.title}</span><span className="block text-sm text-muted-foreground font-normal">{ago(note.updated_at)}</span></span><ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" /></Button>) : <div className="border-t border-border px-4 py-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{query ? 'No matching documents' : 'Nothing here yet'}</p>{group.id !== 'other' && <Button variant="outline" size="sm" className="rounded-full gap-2" onClick={() => onTool(group.id)}><Plus className="h-4 w-4" />Create</Button>}</div>)}
      </div>; })}
    </div>
    <h2 className="text-2xl font-bold pt-2">Class Management</h2>
    <div className="space-y-2">
      {[{ tool: 'results', title: 'Student Progress', text: 'Track grades & performance', icon: BarChart3, tone: 'tone-violet' }, { tool: 'students', title: 'Parent Messages', text: 'Updates for parents and guardians', icon: MessagesSquare, tone: 'tone-blue' }, { tool: 'classes', title: 'Class Announcements', text: 'Post to all parents & students', icon: Megaphone, tone: 'tone-orange' }].map(item => <Button key={item.title} variant="ghost" onClick={() => onTool(item.tool)} className={row}><span className={`home-icon ${item.tone} h-10 w-10`}><item.icon className="h-5 w-5" /></span><span className="flex-1 min-w-0"><span className="block text-lg font-bold">{item.title}</span><span className="block text-sm text-muted-foreground font-normal">{item.text}</span></span><ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" /></Button>)}
    </div>
    <div className="flex flex-wrap items-center gap-3 pt-2"><span className="text-xs font-semibold tracking-widest text-muted-foreground flex-1">FOLDERS</span><Button variant="outline" className="rounded-full gap-2" onClick={onFolders}><span aria-hidden="true">📁</span>Unfiled <span className="text-muted-foreground">{unfiled}</span></Button><Button variant="outline" className="rounded-full gap-2 border-dashed text-primary" onClick={onFolders}><Plus className="h-4 w-4" />New folder</Button></div>
  </section>;
}
