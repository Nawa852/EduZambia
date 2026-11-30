import { useRef,useState } from 'react';
import { Save,Download,Printer } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs,TabsList,TabsTrigger,TabsContent } from '@/components/ui/tabs';
import { updateNote,type WorkspaceNote } from '@/lib/notesWorkspace';
import { printWorkspaceElement } from '@/lib/printWorkspace';
import { exportTeacherWord } from '@/lib/teacherWordExport';
import { toast } from 'sonner';
export default function TeacherDocumentEditor({note}:{note:WorkspaceNote}) {
  const [title,setTitle]=useState(note.title || 'Teaching document');const [body,setBody]=useState(note.content);const [busy,setBusy]=useState(false);const printRef=useRef<HTMLDivElement>(null);
  return <div className="space-y-4"><div className="flex flex-wrap gap-2"><Button disabled={busy || !title.trim()} onClick={async()=>{setBusy(true);try{await updateNote(note.id,{title,content:body});toast.success('Document saved');}catch{toast.error('Could not save document');}finally{setBusy(false);}}}><Save className="mr-2 h-4 w-4" />Save</Button><Button variant="outline" onClick={async()=>{try{await exportTeacherWord(title,body);}catch{toast.error('Could not export document');}}}><Download className="mr-2 h-4 w-4" />Word</Button><Button variant="outline" onClick={()=>printWorkspaceElement(printRef.current)}><Printer className="mr-2 h-4 w-4" />Print / PDF</Button></div><Tabs defaultValue="document"><TabsList><TabsTrigger value="document">Document</TabsTrigger><TabsTrigger value="edit">Edit</TabsTrigger></TabsList><TabsContent value="document"><div ref={printRef} className="workspace-paper prose prose-sm dark:prose-invert max-w-none break-words"><h1>{title}</h1><ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown></div></TabsContent><TabsContent value="edit" className="space-y-3"><Input aria-label="Document title" value={title} onChange={e=>setTitle(e.target.value)} /><Textarea aria-label="Document body" rows={20} value={body} onChange={e=>setBody(e.target.value)} /></TabsContent></Tabs></div>;
}