import { useRef, useState } from 'react';
import { ImagePlus, Loader2, PenLine, FileSearch } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { drawDiagram, savePicture } from '@/lib/noteImages';

type BankDiagram = { id: string; label: string; url: string };

/** Lets a teacher put pictures into lesson notes: their own, a past-paper diagram, or a drawn line diagram. */
export default function NotePictures({ subject, grade, onAdd }: { subject: string; grade: string; onAdd: (caption: string, file: string) => void }) {
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState<'' | 'upload' | 'draw' | 'bank'>('');
  const [bank, setBank] = useState<BankDiagram[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const run = async (kind: typeof busy, work: () => Promise<void>) => {
    setBusy(kind);
    try { await work(); } catch (error) { toast.error(error instanceof Error ? error.message : 'That did not work. Try again.'); } finally { setBusy(''); }
  };
  const upload = (file?: File) => file && run('upload', async () => {
    if (!file.type.startsWith('image/')) throw new Error('Choose a picture file.');
    onAdd(caption.trim() || file.name.replace(/\.[^.]+$/, ''), await savePicture(file)); setCaption('');
  });
  const draw = () => run('draw', async () => {
    if (caption.trim().length < 5) throw new Error('Say what the diagram should show, for example "Labelled diagram of the human heart".');
    onAdd(caption.trim(), await drawDiagram(caption.trim(), subject, grade)); setCaption('');
    toast.success('Diagram added. Check every label before you print.');
  });
  const openBank = () => run('bank', async () => {
    let query = supabase.from('question_bank').select('id,subject,year,paper_label,question_number,diagram_path').not('diagram_path', 'is', null).order('year', { ascending: false }).order('id').limit(24);
    if (subject.trim()) query = query.ilike('subject', `%${subject.trim()}%`);
    const { data, error } = await query;
    if (error) throw new Error('Past-paper diagrams could not be loaded.');
    const rows = data ?? [];
    const { data: signed } = rows.length ? await supabase.storage.from('question-diagrams').createSignedUrls(rows.map(row => row.diagram_path as string), 900) : { data: [] };
    setBank(rows.map((row, index) => ({ id: row.id, label: [row.paper_label || 'Past paper', row.year, row.question_number ? `Question ${row.question_number}` : ''].filter(Boolean).join(' · '), url: signed?.[index]?.signedUrl ?? '' })).filter(item => item.url));
  });
  const pick = (item: BankDiagram) => run('bank', async () => {
    const response = await fetch(item.url);
    if (!response.ok) throw new Error('That diagram could not be opened.');
    onAdd(caption.trim() || item.label, await savePicture(await response.blob())); setCaption('');
  });

  return <section className="space-y-3 rounded-lg border border-border p-3" aria-label="Pictures and diagrams">
    <p className="text-sm font-medium">Pictures and diagrams</p>
    <Input aria-label="Picture caption or diagram description" value={caption} onChange={event => setCaption(event.target.value)} placeholder="Caption, or what the diagram should show" maxLength={300} />
    <div className="flex flex-wrap gap-2">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={event => { void upload(event.target.files?.[0]); event.target.value = ''; }} />
      <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={() => fileRef.current?.click()}>{busy === 'upload' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ImagePlus className="mr-2 h-4 w-4" />}Add my picture</Button>
      <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={draw}>{busy === 'draw' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PenLine className="mr-2 h-4 w-4" />}{busy === 'draw' ? 'Drawing…' : 'Draw a diagram'}</Button>
      <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={openBank}>{busy === 'bank' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileSearch className="mr-2 h-4 w-4" />}Past-paper diagrams</Button>
    </div>
    {bank && (bank.length ? <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{bank.map(item => <button key={item.id} type="button" disabled={!!busy} onClick={() => pick(item)} className="rounded-md border border-border bg-white p-2 text-left text-xs text-black hover:border-primary"><img src={item.url} alt={item.label} className="mb-1 h-24 w-full object-contain" />{item.label}</button>)}</div> : <p className="text-sm text-muted-foreground">No past-paper diagrams are saved for {subject.trim() || 'this subject'} yet. Diagrams added to questions in the Question Bank appear here.</p>)}
    <p className="text-xs text-muted-foreground">New pictures go at the end of the main notes section. Move the picture line in Edit to place it elsewhere.</p>
  </section>;
}
