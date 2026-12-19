import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import {
  Upload, Sparkles, FileText, BookOpen, Brain, ClipboardList,
  MessageSquare, Send, RotateCw, Check, X, ChevronLeft, ChevronRight,
  Loader2, Wand2, GraduationCap, CalendarDays, FolderOpen, Mic, Square,
} from 'lucide-react';
import ResourcePicker from '@/components/Resources/ResourcePicker';
import { downloadAsFile } from '@/lib/resourceRepository';
import { createNote, updateNote } from '@/lib/notesWorkspace';
import { parseStudyPack, serializeStudySet, type SavedStudySet } from '@/lib/studySets';
import StudySetViewer from '@/components/Workspace/StudySetViewer';
import { CurriculumPicker, type CurriculumSelection } from '@/components/Curriculum/CurriculumPicker';
import { curriculumSourceText, studyCurriculumContext } from '@/lib/curriculumGrounding';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1] || '');
    r.onerror = rej;
    r.readAsDataURL(file);
  });

const StudyRoomPage = ({ initialSet, noteId, onSaved, initialSource = '', initialMode = 'paste' }: { initialMode?: 'upload' | 'paste' | 'record'; initialSet?: SavedStudySet; noteId?: string; onSaved?: ()=>void; initialSource?: string } = {}) => {
  const [mode, setMode] = useState(initialMode);
  const [listening, setListening] = useState(false);
  const recognition = useRef<any>(null);
  useEffect(() => () => recognition.current?.stop(), []);
  const [topic, setTopic] = useState('');
  const [curriculum, setCurriculum] = useState<CurriculumSelection | null>(null);
  const [showCurriculum, setShowCurriculum] = useState(false);
  const [text, setText] = useState(initialSource);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [studySet, setStudySet] = useState<SavedStudySet | null>(initialSet || null);
  const [savedId, setSavedId] = useState(noteId);
  const [saving, setSaving] = useState(false);
  const saveSet = async () => {
    if(!studySet || saving)return;
    setSaving(true);
    try {
      const patch={title:studySet.pack.title,content:serializeStudySet(studySet),tags:['study-set',studySet.pack.subject],icon:'📚'};
      if(savedId)await updateNote(savedId,patch);else { const note=await createNote(patch);setSavedId(note.id); }
      toast.success('Study set saved');onSaved?.();
    }catch(e){toast.error(e instanceof Error?e.message:'Could not save study set');}finally{setSaving(false);}
  };
  const [pickerOpen, setPickerOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleRecording = () => {
    if (listening) { recognition.current?.stop(); return; }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { toast.error('Recording is unavailable in this browser. Paste your notes or upload a file instead.'); return; }
    const rec = new SpeechRecognition();
    rec.lang = 'en-GB'; rec.continuous = true; rec.interimResults = false;
    rec.onresult = (event: any) => { let transcript = ''; for (let i = event.resultIndex; i < event.results.length; i++) if (event.results[i].isFinal) transcript += event.results[i][0].transcript + ' '; setText(previous => [previous, transcript.trim()].filter(Boolean).join('\n')); };
    rec.onend = () => setListening(false);
    rec.onerror = () => { setListening(false); toast.error('Could not record. Check microphone access or paste your notes.'); };
    recognition.current = rec;
    try { rec.start(); setListening(true); } catch { setListening(false); toast.error('Could not start the microphone.'); }
  };
  const generate = async () => {
    recognition.current?.stop();
    if (!topic.trim() && !text.trim() && !file) {
      toast.error('Add a topic, paste text, or upload a file first.');
      return;
    }
    setLoading(true);
    try {
      const context = studyCurriculumContext(curriculum);
      const payload: any = { topic: topic.trim(), text: text.trim(), curriculum: context };
      if (file) {
        payload.file = await fileToBase64(file);
        payload.filename = file.name;
        payload.mimeType = file.type || 'application/pdf';
      }
      const { data, error } = await supabase.functions.invoke('ai-study-kit', { body: payload });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const checked = parseStudyPack(data);
      const source = [curriculumSourceText(context), text.trim(), file ? `Source file: ${file.name}` : ''].filter(Boolean).join('\n\n') || topic.trim();
      const next: SavedStudySet = {version:1,kind:'study-set',pack:checked,source,recall:{}};
      setStudySet(next);setSavedId(undefined);
      toast.success('Your study pack is ready.');
    } catch (e: any) {
      toast.error(e.message || 'Failed to generate.');
    } finally {
      setLoading(false);
    }
  };

  const useFromLibrary = async (items: { id: string }[]) => {
    const item = items[0] as any;
    if (!item) return;
    const id = toast.loading('Opening from your library…');
    try {
      const f = await downloadAsFile(item);
      setFile(f);
      if (!topic.trim()) setTopic(item.subject ? `${item.subject} — ${item.title}` : item.title);
      toast.success(`${item.title} ready to study`, { id });
    } catch (e: any) {
      toast.error(e.message || 'Could not open that file', { id });
    }
  };

  return (
    <div className="bg-background">
      <div className="mx-auto w-full max-w-4xl py-4 space-y-6">
        {/* Hero */}
        {!studySet && <header className="space-y-1.5"><h1 className="text-2xl font-semibold">Create a study set</h1></header>}

        {!studySet && <div className="space-y-3"><div className="grid grid-cols-3 gap-2">{(['upload','paste','record'] as const).map(value=><Button key={value} variant="outline" aria-pressed={mode===value} className={`h-12 rounded-2xl capitalize gap-2 ${mode===value?'bg-brand-gradient':''}`} onClick={()=>{setMode(value); if(value==='upload')fileRef.current?.click();}}>{value==='upload'?<Upload className="h-4 w-4" />:value==='record'?<Mic className="h-4 w-4" />:<FileText className="h-4 w-4" />}{value}</Button>)}</div>{mode==='record'&&<Button variant="outline" className="w-full rounded-full gap-2" onClick={toggleRecording}>{listening?<Square className="h-4 w-4" />:<Mic className="h-4 w-4" />}{listening?'Stop recording':'Start recording'}</Button>}</div>}
        {!studySet ? (
          <UploadPanel
            topic={topic} setTopic={setTopic}
            text={text} setText={setText}
            file={file} setFile={setFile}
            loading={loading} onGenerate={generate}
            fileRef={fileRef}
            curriculum={curriculum} showCurriculum={showCurriculum} setShowCurriculum={setShowCurriculum}
            onCurriculumChange={(selection: CurriculumSelection) => { setCurriculum(selection); if (selection.topic) setTopic(`${selection.subject?.name || ''} — ${selection.topic.title}`); }}
            onOpenLibrary={() => setPickerOpen(true)}
          />
        ) : (
          <StudySetViewer value={studySet} onChange={setStudySet} onSave={saveSet} saving={saving} onBack={() => {setStudySet(null);setSavedId(undefined);onSaved?.();}} />
        )}

        <ResourcePicker
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          multiple={false}
          title="Study a file from your library"
          onSelect={(items) => void useFromLibrary(items as any)}
        />
      </div>
    </div>
  );
};

const UploadPanel = ({ topic, setTopic, text, setText, file, setFile, loading, onGenerate, fileRef, onOpenLibrary, curriculum, showCurriculum, setShowCurriculum, onCurriculumChange }: any) => (
  <div className="space-y-4">
    <Card className="p-5 sm:p-6 rounded-[22px] border-border/50 shadow-sm space-y-5">
      <Button type="button" variant="outline" className="w-full rounded-xl h-11" onClick={() => setShowCurriculum(!showCurriculum)}>
        <GraduationCap className="mr-2 h-4 w-4" />{showCurriculum ? 'Hide syllabus topics' : 'Choose a verified syllabus topic'}
      </Button>
      {showCurriculum && <CurriculumPicker depth="topic" onChange={onCurriculumChange} />}
      {curriculum?.topic && <p className="text-xs text-muted-foreground">Notes, flashcards and quiz questions will stay within {curriculum.topic.code || ''} {curriculum.topic.title}.</p>}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-muted-foreground">What are you studying?</label>
        <Input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Grade 12 Chemistry — Organic reactions" className="rounded-xl h-11" />
      </div>

      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) setFile(f); }}
        className="rounded-2xl border border-dashed border-border hover:border-primary/50 hover:bg-primary/[0.03] p-8 text-center cursor-pointer transition-colors"
      >
        <input ref={fileRef} type="file" hidden accept=".pdf,.txt,.doc,.docx,.md,image/*"
          onChange={e => setFile(e.target.files?.[0] || null)} />
        <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2.5">
          <Upload className="w-5 h-5" />
        </div>
        {file ? (
          <div className="text-sm">
            <p className="font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB — tap to replace</p>
          </div>
        ) : (
          <div>
            <p className="text-[15px] font-medium">Drop a PDF, notes or a textbook page</p>
            <p className="text-[13px] text-muted-foreground mt-0.5">PDF, DOCX, TXT or a photo</p>
          </div>
        )}
      </div>

      <Button variant="outline" onClick={onOpenLibrary} className="w-full rounded-xl h-11 gap-2">
        <FolderOpen className="w-4 h-4" /> Use a file from my library
      </Button>

      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-muted-foreground">Or paste text</label>
        <Textarea value={text} onChange={e => setText(e.target.value)} rows={5}
          placeholder="Paste lecture notes, a chapter, anything…"
          className="rounded-xl resize-none" />
      </div>

      <Button onClick={onGenerate} disabled={loading} size="lg" className="w-full rounded-xl h-12 text-[15px]">
        {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Building your study pack…</>
                 : <><Wand2 className="w-4 h-4 mr-2" /> Generate study pack</>}
      </Button>
    </Card>

  </div>
);


export default StudyRoomPage;
