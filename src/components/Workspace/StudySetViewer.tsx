import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Loader2, Save, Volume2, Square, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { blankQuestion, type SavedStudySet, type Recall } from '@/lib/studySets';
import { QuizRunner, TutorChat } from './StudySetPractice';

export default function StudySetViewer({ value, onChange, onSave, saving, onBack }: { value: SavedStudySet; onChange: (value: SavedStudySet)=>void; onSave: ()=>void; saving: boolean; onBack?: ()=>void }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const { pack } = value;
  const card = pack.flashcards[index];
  const blank = card ? blankQuestion(card.a) : null;
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  const move = (n: number) => { setIndex(Math.max(0,Math.min(pack.flashcards.length-1,n)));setFlipped(false);setAnswer('');setFeedback(''); };
  const rate = (rating: Recall) => { onChange({...value,recall:{...value.recall,[String(index)]:rating}});move(index+1); };
  const download = () => {
    const text = `${pack.title}\n\n${pack.summary}\n\n${pack.keyPoints.join('\n')}\n\nFlashcards\n${pack.flashcards.map(c=>`${c.q}\n${c.a}`).join('\n\n')}`;
    const url = URL.createObjectURL(new Blob([text],{type:'text/plain'}));
    const a=document.createElement('a');a.href=url;a.download=`${pack.title}.txt`;a.click();URL.revokeObjectURL(url);
  };
  const markWritten = async () => {
    if (!card || !answer.trim()) return;
    setBusy(true);
    try {
      const {data,error}=await supabase.functions.invoke('ai-study-chat',{body:{messages:[{role:'system',content:`Give formative feedback on a learner answer. Use the supplied reference, identify correct ideas and gaps. Do not claim an official grade. Reference: ${card.a}`},{role:'user',content:`Question: ${card.q}\nMy answer: ${answer}`}]}});
      if(error)throw error; if(data?.error)throw new Error(data.error);
      setFeedback(data.content || 'No feedback returned. Try again.');
    } catch(e){toast.error(e instanceof Error?e.message:'Could not review answer');}finally{setBusy(false);}
  };
  const listen = () => {
    if(!window.speechSynthesis){toast.error('Audio playback is unavailable on this device');return;}
    if(speaking){window.speechSynthesis.cancel();setSpeaking(false);return;}
    const speech=new SpeechSynthesisUtterance(`${pack.title}. ${pack.summary}. ${pack.keyPoints.join('. ')}`);
    speech.onend=()=>setSpeaking(false);speech.onerror=()=>setSpeaking(false);
    window.speechSynthesis.speak(speech);setSpeaking(true);
  };
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
      {onBack && <Button variant="ghost" size="icon" aria-label="Back to study sets" onClick={onBack}><ArrowLeft className="h-5 w-5" /></Button>}
      <div className="order-first w-full min-w-0"><h2 className="text-xl font-semibold break-words">{pack.title}</h2><p className="text-xs text-muted-foreground mt-1">{pack.subject} · {pack.level}</p></div>
      <Button variant="ghost" size="icon" onClick={download} title="Download notes" aria-label="Download notes"><Download className="h-4 w-4" /></Button>
      <Button onClick={onSave} disabled={saving} className="gap-2">{saving?<Loader2 className="h-4 w-4 animate-spin" />:<Save className="h-4 w-4" />}Save</Button>
    </header>
    <Tabs defaultValue="notes">
      <TabsList className="flex w-full justify-start overflow-x-auto h-auto bg-transparent border-b border-border rounded-none pb-3 gap-1">
        {[['notes','📝 Notes'],['flashcards','📚 Flashcards'],['quiz','💬 Quiz'],['written','✍️ Written test'],['blanks','🧩 Fill the blank'],['tutor','🤖 Personal tutor'],['audio','🎧 Audio'],['plan','🗓️ Study plan'],['source','📄 Source']].map(([id,label])=><TabsTrigger key={id} value={id} className="shrink-0 rounded-full px-4 py-2">{label}</TabsTrigger>)}
      </TabsList>
      <TabsContent value="notes" className="space-y-5 pt-4"><div className="prose prose-sm max-w-none dark:prose-invert"><ReactMarkdown>{pack.summary}</ReactMarkdown></div><ul className="list-disc pl-5 space-y-2 text-sm">{pack.keyPoints.map(point=><li key={point}>{point}</li>)}</ul>{pack.outline.map(c=><section key={c.chapter} className="border-t border-border pt-4"><h3 className="font-semibold">{c.chapter}</h3><ul className="mt-2 text-sm space-y-2">{c.lessons.map(l=><li key={l}>{l}</li>)}</ul></section>)}</TabsContent>
      <TabsContent value="flashcards" className="pt-4 space-y-5">{card ? <><div className="flex justify-between text-xs text-muted-foreground"><span>{value.recall[String(index)] || 'unfamiliar'}</span><span>{index+1} / {pack.flashcards.length}</span></div><Button variant="outline" onClick={()=>setFlipped(!flipped)} className="w-full min-h-64 h-auto whitespace-normal text-center p-8 bg-card"><span><span className="block text-xs text-muted-foreground mb-5">{flipped?'Answer':'Question'}</span><span className="text-xl">{flipped?card.a:card.q}</span></span></Button>{flipped && <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{(['unfamiliar','learning','familiar','mastered'] as const).map(r=><Button key={r} variant="outline" className={`recall-${r} capitalize`} onClick={()=>rate(r)}>{r}</Button>)}</div>}<div className="flex justify-between"><Button variant="ghost" size="icon" aria-label="Previous card" disabled={index===0} onClick={()=>move(index-1)}><ChevronLeft /></Button><Button variant="ghost" size="icon" aria-label="Next card" disabled={index===pack.flashcards.length-1} onClick={()=>move(index+1)}><ChevronRight /></Button></div></>:<p className="py-12 text-center text-muted-foreground">No flashcards in this set.</p>}</TabsContent>
      <TabsContent value="quiz" className="pt-4"><QuizRunner quiz={pack.quiz} onComplete={score=>onChange({...value,quizScore:score})} /></TabsContent>
      <TabsContent value="written" className="pt-4 space-y-4">{card ? <><h3 className="font-semibold">{card.q}</h3><Textarea aria-label="Written answer" rows={6} value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Write your answer…" /><Button onClick={markWritten} disabled={busy||!answer.trim()} className="gap-2">{busy?<Loader2 className="h-4 w-4 animate-spin" />:<Send className="h-4 w-4" />}Review answer</Button>{feedback&&<div className="prose prose-sm dark:prose-invert"><ReactMarkdown>{feedback}</ReactMarkdown></div>}<Button variant="ghost" onClick={()=>move(index+1)} disabled={index===pack.flashcards.length-1}>Next question</Button></>:<p>No written questions in this set.</p>}</TabsContent>
      <TabsContent value="blanks" className="pt-4 space-y-4">{blank?<><p className="text-lg leading-relaxed">{blank.question}</p><Input aria-label="Missing word" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Missing word" /><Button onClick={()=>setFeedback(answer.trim().toLowerCase()===blank.answer.toLowerCase()?'Correct':`Answer: ${blank.answer}`)}>Check answer</Button>{feedback&&<p role="status">{feedback}</p>}<Button variant="ghost" onClick={()=>move(index+1)} disabled={index===pack.flashcards.length-1}>Next</Button></>:<p>No suitable fill-in-the-blank question in this card.</p>}</TabsContent>
      <TabsContent value="tutor" className="pt-4"><TutorChat pack={pack} /></TabsContent>
      <TabsContent value="audio" className="pt-4 text-center space-y-5"><div className="text-5xl py-6" aria-hidden="true">🎧</div><h3 className="text-xl font-semibold">{pack.title}</h3><p className="text-sm text-muted-foreground">Audio reading · {pack.summary.split(/\s+/).length} words</p><Button onClick={listen} className="gap-2">{speaking?<Square className="h-4 w-4" />:<Volume2 className="h-4 w-4" />}{speaking?'Stop':'Listen'}</Button></TabsContent>
      <TabsContent value="plan" className="space-y-4 pt-4">{pack.studyPlan.map(d=><section key={d.day} className="border-b border-border pb-4"><h3 className="font-semibold">Day {d.day} · {d.focus}</h3>{d.tasks.map(t=><label key={t} className="flex items-start gap-3 mt-3 text-sm"><input type="checkbox" className="mt-1 accent-primary" />{t}</label>)}</section>)}</TabsContent>
      <TabsContent value="source" className="pt-4 whitespace-pre-wrap text-sm break-words">{value.source || 'Topic-based study set. No source document was attached.'}</TabsContent>
    </Tabs>
  </div>;
}