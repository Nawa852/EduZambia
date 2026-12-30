import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Loader2, Save, Volume2, Square, Send, Plus, Shuffle, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { blankQuestion, masteryPercent, recallCounts, removeCard, reviewQueue, type SavedStudySet, type Recall } from '@/lib/studySets';
import { QuizRunner, TutorChat } from './StudySetPractice';

export default function StudySetViewer({ value, onChange, onSave, saving, onBack, actions }: { actions?: React.ReactNode; value: SavedStudySet; onChange: (value: SavedStudySet)=>void; onSave: (silent?: boolean)=>void; saving: boolean; onBack?: ()=>void }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [tab, setTab] = useState('overview');
  const [deckDone, setDeckDone] = useState(false);
  const { pack } = value;
  const everyCard = () => pack.flashcards.map((_, i) => i);
  const [order, setOrder] = useState<number[]>(everyCard);
  const counts = recallCounts(value);
  const patch = (changes: Partial<SavedStudySet['pack']>) => onChange({ ...value, pack: { ...pack, ...changes } });
  // Progress and edits save themselves shortly after each change.
  const saveRef = useRef(onSave); saveRef.current = onSave;
  const fingerprint = JSON.stringify([value.recall, value.quizScore, value.planDone, pack]);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } const timer = setTimeout(() => saveRef.current(true), 900); return () => clearTimeout(timer); }, [fingerprint]);
  useEffect(() => { setOrder(pack.flashcards.map((_, i) => i)); setIndex(i => Math.max(0, Math.min(i, pack.flashcards.length - 1))); }, [pack.flashcards.length]);
  const card = pack.flashcards[index];
  const blank = card ? blankQuestion(card.a) : null;
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  const move = (n: number) => { setIndex(Math.max(0,Math.min(pack.flashcards.length-1,n)));setFlipped(false);setAnswer('');setFeedback(''); };
  const pos = Math.max(0, order.indexOf(index));
  const go = (p: number) => { if (p >= 0 && p < order.length) move(order[p]); };
  const rate = (rating: Recall) => { onChange({...value,recall:{...value.recall,[String(index)]:rating}}); if (pos >= order.length - 1) setDeckDone(true); else go(pos + 1); };
  const startDeck = (kind: 'all' | 'review' | 'shuffle') => {
    const list = kind === 'review' ? reviewQueue(value) : kind === 'shuffle' ? everyCard().sort(() => Math.random() - 0.5) : everyCard();
    if (!list.length) { toast.info(pack.flashcards.length ? 'No cards left to review — you know them all.' : 'This set has no flashcards yet.'); return; }
    setOrder(list); move(list[0]); setDeckDone(false); setTab('flashcards');
  };
  const modes: [string, string, string, string][] = [['flashcards','🃏','Flashcards',`${pack.flashcards.length} cards`],['quiz','❓','Quiz',value.quizScore!=null?`Last score ${value.quizScore}/${pack.quiz.length}`:`${pack.quiz.length} questions`],['written','✍️','Written test','Typed answers with feedback'],['blanks','🧩','Fill the blank','Recall the missing word'],['tutor','🤖','Tutor','Ask about this set'],['audio','🎧','Audio','Listen to the summary'],['notes','📝','Notes','Summary and key points'],['plan','🗓️','Study plan',`${pack.studyPlan.length} days`],['edit','✏️','Edit','Change any card or question']];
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
      {actions}<span role="status" className="text-xs text-muted-foreground ml-auto">{saving?'Saving…':'Saved automatically'}</span><Button variant="outline" onClick={()=>onSave()} disabled={saving} className="gap-2">{saving?<Loader2 className="h-4 w-4 animate-spin" />:<Save className="h-4 w-4" />}Save</Button>
    </header>
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="flex w-full justify-start overflow-x-auto h-auto bg-transparent border-b border-border rounded-none pb-3 gap-1">
        {[['overview','🏠 Overview'],['notes','📝 Notes'],['flashcards','📚 Flashcards'],['quiz','💬 Quiz'],['written','✍️ Written test'],['blanks','🧩 Fill the blank'],['tutor','🤖 Personal tutor'],['audio','🎧 Audio'],['plan','🗓️ Study plan'],['edit','✏️ Edit'],['source','📄 Source']].map(([id,label])=><TabsTrigger key={id} value={id} className="shrink-0 rounded-full px-4 py-2">{label}</TabsTrigger>)}
      </TabsList>
      <TabsContent value="overview" className="space-y-5 pt-4">
        <section aria-label="Progress" className="home-card p-5 space-y-3"><div className="flex items-baseline justify-between"><h3 className="font-semibold">Your progress</h3><span className="text-sm text-muted-foreground">{masteryPercent(value)}% known</span></div>{(['unfamiliar','learning','familiar','mastered'] as const).map(r=><div key={r} className="flex items-center gap-2"><span className="w-10 text-center text-sm font-semibold rounded-lg border border-border py-1">{counts[r]}</span><div className={`recall-${r} flex-1 rounded-lg px-3 py-1.5 text-sm capitalize relative overflow-hidden`}><span className="relative">{r}</span><span aria-hidden="true" className="absolute left-0 bottom-0 h-1 bg-current opacity-70" style={{width:`${pack.flashcards.length?counts[r]/pack.flashcards.length*100:0}%`}} /></div></div>)}
          <div className="grid gap-2 sm:grid-cols-2 pt-1"><Button className="bg-brand-gradient rounded-full" onClick={()=>startDeck('review')}>Review cards I don't know yet ({reviewQueue(value).length})</Button><Button variant="outline" className="rounded-full gap-2" onClick={()=>startDeck('shuffle')}><Shuffle className="h-4 w-4" />Shuffle all cards</Button></div></section>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{modes.map(([id,emoji,label,caption])=><Button key={id} variant="ghost" onClick={()=>id==='flashcards'?startDeck('all'):setTab(id)} className="home-card h-auto flex-col items-start gap-1 p-4 text-left whitespace-normal"><span className="text-2xl" aria-hidden="true">{emoji}</span><span className="font-semibold">{label}</span><span className="text-xs font-normal text-muted-foreground">{caption}</span></Button>)}</div>
      </TabsContent>
      <TabsContent value="edit" className="space-y-6 pt-4">
        <section className="space-y-3"><h3 className="font-semibold">Title and notes</h3><Input aria-label="Study set title" value={pack.title} onChange={e=>patch({title:e.target.value})} /><Textarea aria-label="Summary" rows={6} value={pack.summary} onChange={e=>patch({summary:e.target.value})} /><Textarea aria-label="Key points, one per line" rows={5} value={pack.keyPoints.join('\n')} onChange={e=>patch({keyPoints:e.target.value.split('\n')})} placeholder="Key points, one per line" /></section>
        <section className="space-y-3"><h3 className="font-semibold">Flashcards ({pack.flashcards.length})</h3>{pack.flashcards.map((c,i)=><div key={i} className="home-card p-3 space-y-2"><div className="flex items-center justify-between text-xs text-muted-foreground"><span>Card {i+1}</span><Button variant="ghost" size="icon" aria-label={`Delete card ${i+1}`} onClick={()=>onChange(removeCard(value,i))}><Trash2 className="h-4 w-4" /></Button></div><Textarea aria-label={`Card ${i+1} question`} rows={2} value={c.q} onChange={e=>patch({flashcards:pack.flashcards.map((x,n)=>n===i?{...x,q:e.target.value}:x)})} /><Textarea aria-label={`Card ${i+1} answer`} rows={2} value={c.a} onChange={e=>patch({flashcards:pack.flashcards.map((x,n)=>n===i?{...x,a:e.target.value}:x)})} /></div>)}<Button variant="outline" className="gap-2 rounded-full" onClick={()=>patch({flashcards:[...pack.flashcards,{q:'New question',a:'Answer'}]})}><Plus className="h-4 w-4" />Add card</Button></section>
        <section className="space-y-3"><h3 className="font-semibold">Quiz questions ({pack.quiz.length})</h3>{pack.quiz.map((q,i)=>{const set=(changes:Partial<typeof q>)=>patch({quiz:pack.quiz.map((x,n)=>n===i?{...x,...changes}:x)});return <div key={i} className="home-card p-3 space-y-2"><div className="flex items-center justify-between text-xs text-muted-foreground"><span>Question {i+1} · select the correct option</span><Button variant="ghost" size="icon" aria-label={`Delete question ${i+1}`} onClick={()=>patch({quiz:pack.quiz.filter((_,n)=>n!==i)})}><Trash2 className="h-4 w-4" /></Button></div><Textarea aria-label={`Question ${i+1}`} rows={2} value={q.question} onChange={e=>set({question:e.target.value})} />{q.options.map((o,n)=><div key={n} className="flex items-center gap-2"><input type="radio" className="accent-primary h-4 w-4 shrink-0" name={`correct-${i}`} aria-label={`Option ${n+1} is correct`} checked={q.correct===n} onChange={()=>set({correct:n})} /><Input aria-label={`Question ${i+1} option ${n+1}`} value={o} onChange={e=>set({options:q.options.map((x,m)=>m===n?e.target.value:x)})} /></div>)}<Input aria-label={`Question ${i+1} explanation`} placeholder="Explanation" value={q.explanation} onChange={e=>set({explanation:e.target.value})} /></div>;})}<Button variant="outline" className="gap-2 rounded-full" onClick={()=>patch({quiz:[...pack.quiz,{question:'New question',options:['Option 1','Option 2','Option 3','Option 4'],correct:0,explanation:''}]})}><Plus className="h-4 w-4" />Add question</Button></section>
      </TabsContent>
      <TabsContent value="notes" className="space-y-5 pt-4"><div className="prose prose-sm max-w-none dark:prose-invert"><ReactMarkdown>{pack.summary}</ReactMarkdown></div><ul className="list-disc pl-5 space-y-2 text-sm">{pack.keyPoints.map(point=><li key={point}>{point}</li>)}</ul>{pack.outline.map(c=><section key={c.chapter} className="border-t border-border pt-4"><h3 className="font-semibold">{c.chapter}</h3><ul className="mt-2 text-sm space-y-2">{c.lessons.map(l=><li key={l}>{l}</li>)}</ul></section>)}</TabsContent>
      <TabsContent value="flashcards" className="pt-4 space-y-5">{!card ? <p className="py-12 text-center text-muted-foreground">No flashcards in this set. Add some under Edit.</p> : deckDone ? <div className="home-card p-6 text-center space-y-4"><div className="text-4xl" aria-hidden="true">🎉</div><h3 className="text-xl font-semibold">Deck finished</h3><p className="text-sm text-muted-foreground">{counts.mastered+counts.familiar} of {pack.flashcards.length} cards known · {reviewQueue(value).length} still to learn</p><div className="grid gap-2 sm:grid-cols-2"><Button className="bg-brand-gradient rounded-full" onClick={()=>startDeck('review')}>Review what I don't know</Button><Button variant="outline" className="rounded-full" onClick={()=>startDeck('all')}>Start again</Button></div></div> : <><div className="flex items-center justify-between text-xs text-muted-foreground"><span className={`recall-${value.recall[String(index)] || 'unfamiliar'} rounded-full px-3 py-1 capitalize`}>{value.recall[String(index)] || 'unfamiliar'}</span><span>{pos+1} / {order.length}{order.length<pack.flashcards.length?' to review':''}</span></div><div className="h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary transition-all" style={{width:`${(pos+1)/order.length*100}%`}} /></div><Button variant="outline" onClick={()=>setFlipped(!flipped)} aria-label={flipped?'Show question':'Show answer'} className="w-full min-h-64 h-auto whitespace-normal text-center p-8 bg-card rounded-3xl"><span><span className="block text-xs text-muted-foreground mb-5">{flipped?'Answer':'Question · tap to flip'}</span><span className="text-xl">{flipped?card.a:card.q}</span></span></Button>{flipped ? <div className="space-y-2"><p className="text-sm text-center text-muted-foreground">How well did you know this?</p><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{(['unfamiliar','learning','familiar','mastered'] as const).map(r=><Button key={r} variant="outline" className={`recall-${r} capitalize`} onClick={()=>rate(r)}>{r}</Button>)}</div></div> : <Button className="w-full rounded-full" onClick={()=>setFlipped(true)}>Show answer</Button>}<div className="flex justify-between items-center"><Button variant="ghost" size="icon" aria-label="Previous card" disabled={pos===0} onClick={()=>go(pos-1)}><ChevronLeft /></Button><Button variant="ghost" size="sm" className="gap-2" onClick={()=>startDeck('shuffle')}><Shuffle className="h-4 w-4" />Shuffle</Button><Button variant="ghost" size="icon" aria-label="Next card" disabled={pos===order.length-1} onClick={()=>go(pos+1)}><ChevronRight /></Button></div></>}</TabsContent>
      <TabsContent value="quiz" className="pt-4"><QuizRunner quiz={pack.quiz} onComplete={score=>onChange({...value,quizScore:score})} /></TabsContent>
      <TabsContent value="written" className="pt-4 space-y-4">{card ? <><h3 className="font-semibold">{card.q}</h3><Textarea aria-label="Written answer" rows={6} value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Write your answer…" /><Button onClick={markWritten} disabled={busy||!answer.trim()} className="gap-2">{busy?<Loader2 className="h-4 w-4 animate-spin" />:<Send className="h-4 w-4" />}Review answer</Button>{feedback&&<div className="prose prose-sm dark:prose-invert"><ReactMarkdown>{feedback}</ReactMarkdown></div>}<Button variant="ghost" onClick={()=>move(index+1)} disabled={index===pack.flashcards.length-1}>Next question</Button></>:<p>No written questions in this set.</p>}</TabsContent>
      <TabsContent value="blanks" className="pt-4 space-y-4">{blank?<><p className="text-lg leading-relaxed">{blank.question}</p><Input aria-label="Missing word" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Missing word" /><Button onClick={()=>setFeedback(answer.trim().toLowerCase()===blank.answer.toLowerCase()?'Correct':`Answer: ${blank.answer}`)}>Check answer</Button>{feedback&&<p role="status">{feedback}</p>}<Button variant="ghost" onClick={()=>move(index+1)} disabled={index===pack.flashcards.length-1}>Next</Button></>:<p>No suitable fill-in-the-blank question in this card.</p>}</TabsContent>
      <TabsContent value="tutor" className="pt-4"><TutorChat pack={pack} /></TabsContent>
      <TabsContent value="audio" className="pt-4 text-center space-y-5"><div className="text-5xl py-6" aria-hidden="true">🎧</div><h3 className="text-xl font-semibold">{pack.title}</h3><p className="text-sm text-muted-foreground">Audio reading · {pack.summary.split(/\s+/).length} words</p><Button onClick={listen} className="gap-2">{speaking?<Square className="h-4 w-4" />:<Volume2 className="h-4 w-4" />}{speaking?'Stop':'Listen'}</Button></TabsContent>
      <TabsContent value="plan" className="space-y-4 pt-4">{pack.studyPlan.map(d=><section key={d.day} className="border-b border-border pb-4"><h3 className="font-semibold">Day {d.day} · {d.focus}</h3>{d.tasks.map(t=><label key={t} className="flex items-start gap-3 mt-3 text-sm"><input type="checkbox" className="mt-1 accent-primary" checked={(value.planDone||[]).includes(`${d.day}:${t}`)} onChange={e=>onChange({...value,planDone:e.target.checked?[...(value.planDone||[]),`${d.day}:${t}`]:(value.planDone||[]).filter(x=>x!==`${d.day}:${t}`)})} />{t}</label>)}</section>)}</TabsContent>
      <TabsContent value="source" className="pt-4 whitespace-pre-wrap text-sm break-words">{value.source || 'Topic-based study set. No source document was attached.'}</TabsContent>
    </Tabs>
  </div>;
}