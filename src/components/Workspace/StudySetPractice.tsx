import { useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { GraduationCap, Check, X, Loader2, Send } from 'lucide-react';
import type { StudyPack } from '@/lib/studySets';
type Pack = StudyPack;
type Quiz = StudyPack['quiz'][number];
export const QuizRunner = ({ quiz: all, onComplete }: { quiz: Quiz[]; onComplete?: (score: number)=>void }) => {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [subset, setSubset] = useState<number[] | null>(null);
  const quiz = useMemo(() => subset ? subset.map(n => all[n]).filter(Boolean) : all, [subset, all]);
  const score = useMemo(() => quiz.reduce((s, qq, idx) => s + (answers[idx] === qq.correct ? 1 : 0), 0), [answers, quiz]);
  if (!all.length) return <Card className="p-8 text-center text-muted-foreground rounded-3xl">No quiz questions in this set. Add some under Edit.</Card>;
  const q = quiz[i];
  const selected = answers[i];
  const restart = (ids: number[] | null) => { setSubset(ids); setAnswers({}); setI(0); setDone(false); };

  if (done || !q) {
    const missed = quiz.map((qq, idx) => ({ qq, idx })).filter(({ qq, idx }) => answers[idx] !== qq.correct);
    return (
    <Card className="p-6 rounded-3xl space-y-4">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center"><GraduationCap className="w-8 h-8" /></div>
        <h3 className="text-2xl font-bold">You scored {score} / {quiz.length}</h3>
        <p className="text-muted-foreground">{!missed.length ? 'Every answer correct.' : `${missed.length} to review below.`}</p>
      </div>
      {!!missed.length && <section aria-label="Missed questions" className="space-y-3">{missed.map(({ qq, idx }) => <div key={idx} className="rounded-xl border border-border p-3 text-sm space-y-1"><p className="font-medium">{qq.question}</p><p className="text-destructive">Your answer: {qq.options[answers[idx]] ?? 'none'}</p><p className="text-success">Correct answer: {qq.options[qq.correct]}</p>{qq.explanation && <p className="text-muted-foreground">{qq.explanation}</p>}</div>)}</section>}
      <div className="grid gap-2 sm:grid-cols-2">
        {!!missed.length && <Button onClick={() => restart(missed.map(m => subset ? subset[m.idx] : m.idx))} className="rounded-xl">Retry missed questions</Button>}
        <Button variant="outline" onClick={() => restart(null)} className="rounded-xl">Restart whole quiz</Button>
      </div>
    </Card>
  ); }

  return (
    <Card className="p-6 rounded-3xl space-y-4">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Question {i + 1} of {quiz.length}{subset ? ' · missed questions' : ''}</span>
        <span>Score: {score}</span>
      </div>
      <Progress value={((i + 1) / quiz.length) * 100} className="h-1.5" />
      <h3 className="font-semibold text-lg">{q.question}</h3>
      <div className="space-y-2">
        {q.options.map((opt, idx) => {
          const isSel = selected === idx;
          const isCorrect = q.correct === idx;
          const show = selected !== undefined;
          return (
            <Button variant="outline" key={idx} onClick={() => selected === undefined && setAnswers({ ...answers, [i]: idx })} disabled={selected !== undefined}
              className={`h-auto whitespace-normal w-full justify-start text-left p-3 rounded-lg border transition disabled:opacity-100 ${!show ? 'border-border hover:border-primary hover:bg-primary/5' : isCorrect ? 'border-success bg-success/10' : isSel ? 'border-destructive bg-destructive/10' : 'border-border opacity-60'}`}>
              <div className="flex items-center gap-2 text-sm">
                {show && isCorrect && <Check className="w-4 h-4 text-success" />}
                {show && isSel && !isCorrect && <X className="w-4 h-4 text-destructive" />}
                {opt}
              </div>
            </Button>
          );
        })}
      </div>
      {selected !== undefined && q.explanation && <div className="p-3 rounded-xl bg-muted/60 text-sm"><span className="font-medium">Explanation: </span>{q.explanation}</div>}
      <div className="flex justify-end">
        <Button disabled={selected === undefined} onClick={() => { if (i === quiz.length - 1) { setDone(true); if (!subset) onComplete?.(score); } else setI(i + 1); }} className="rounded-xl">
          {i === quiz.length - 1 ? 'See results' : 'Next'}
        </Button>
      </div>
    </Card>
  );
};

export const TutorChat = ({ pack }: { pack: Pack }) => {
  const context = `The student is studying: "${pack.title}" (${pack.subject}, ${pack.level}).
Summary of their material:\n${pack.summary}\n\nKey points:\n- ${pack.keyPoints?.join('\n- ')}\n\nAnswer questions using this material as ground truth. Be concise, use examples, and encourage the student.`;
  const [msgs, setMsgs] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: `Hi! I've read your material on **${pack.title}**. Ask me anything — I can explain, quiz you, or break it down step by step.` },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    const q = input.trim();
    if (!q || sending) return;
    const next = [...msgs, { role: 'user' as const, content: q }];
    setMsgs(next); setInput(''); setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-study-chat', {
        body: { messages: [{ role: 'system', content: context }, ...next] },
      });
      if (error) throw error;
      setMsgs([...next, { role: 'assistant', content: data.content || '…' }]);
    } catch (e: any) {
      toast.error(e.message || 'Chat failed');
    } finally { setSending(false); }
  };

  return (
    <Card className="rounded-3xl border-border/40 overflow-hidden flex flex-col h-[60vh]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
              m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
            }`}>{m.content}</div>
          </div>
        ))}
        {sending && <div className="flex justify-start"><div className="bg-muted px-4 py-2.5 rounded-2xl text-sm"><Loader2 className="w-4 h-4 animate-spin" /></div></div>}
      </div>
      <div className="border-t p-3 flex gap-2">
        <Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about your material…" className="rounded-xl" />
        <Button onClick={send} disabled={!input.trim() || sending} className="rounded-xl"><Send className="w-4 h-4" /></Button>
      </div>
    </Card>
  );
};

