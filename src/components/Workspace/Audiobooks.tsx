import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Headphones, Loader2, Play, RotateCcw, RotateCw } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { listenedPercent, resumeAt, uniqueAudiobooks } from '@/lib/simulationQuiz';
import { useAuth } from '@/components/Auth/AuthProvider';

const BUCKET = 'silozi-books', FOLDER = 'Audio-Books';
const size = (bytes?: number) => (bytes ? `${Math.round(bytes / 1048576)} MB` : '');

export default function Audiobooks() {
  const [search, setSearch] = useState('');
  const [playing, setPlaying] = useState<{ title: string; name: string; url: string } | null>(null);
  const [opening, setOpening] = useState('');
  const books = useQuery({ queryKey: ['audiobooks'], queryFn: async () => { const { data, error } = await supabase.storage.from(BUCKET).list(FOLDER, { limit: 1000, sortBy: { column: 'name', order: 'asc' } }); if (error) throw error; return uniqueAudiobooks(data); } });
  const { user } = useAuth();
  const audio = useRef<HTMLAudioElement>(null);
  const lastSaved = useRef(0);
  const [speed, setSpeed] = useState(1);
  const progress = useQuery({ queryKey: ['audiobook-progress', user?.id], enabled: !!user, queryFn: async () => { const { data, error } = await supabase.from('user_progress_snapshots').select('ref_key,payload,progress').eq('kind', 'audiobook').eq('user_id', user!.id); if (error) throw error; return Object.fromEntries(data.map(r => [r.ref_key, { position: Number((r.payload as { position?: number } | null)?.position ?? 0), percent: Number(r.progress ?? 0) }])); } });
  const remember = async (force = false) => {
    const el = audio.current;
    if (!el || !user || !playing || !Number.isFinite(el.duration)) return;
    if (!force && Math.abs(el.currentTime - lastSaved.current) < 15) return;
    lastSaved.current = el.currentTime;
    const { error } = await supabase.from('user_progress_snapshots').upsert({ user_id: user.id, kind: 'audiobook', ref_key: playing.name, title: playing.title, payload: { position: el.currentTime, duration: el.duration }, progress: listenedPercent(el.currentTime, el.duration), updated_at: new Date().toISOString() }, { onConflict: 'user_id,kind,ref_key' });
    if (!error && force) void progress.refetch();
  };
  const jump = (seconds: number) => { const el = audio.current; if (el) el.currentTime = Math.max(0, Math.min(el.duration || Infinity, el.currentTime + seconds)); };
  const play = async (title: string, name: string) => {
    setOpening(title);
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(`${FOLDER}/${name}`, 6 * 3600);
    setOpening('');
    if (error || !data) { toast.error('Could not open this audiobook'); return; }
    void remember(true);
    lastSaved.current = 0;
    setPlaying({ title, name, url: data.signedUrl });
  };
  const shown = (books.data ?? []).filter(b => b.title.toLowerCase().includes(search.trim().toLowerCase()));
  return <section aria-label="Audiobooks" className="space-y-4">
    {playing && <div className="home-card p-4 space-y-3 sticky top-2 z-10"><p className="font-semibold flex items-center gap-2"><Headphones className="h-5 w-5 text-primary shrink-0" />{playing.title}</p><audio ref={audio} key={playing.url} controls autoPlay src={playing.url} className="w-full" aria-label={`${playing.title} player`} onLoadedMetadata={e => { const el = e.currentTarget; el.playbackRate = speed; const at = resumeAt(progress.data?.[playing.name]?.position ?? 0, el.duration); if (at) el.currentTime = at; }} onTimeUpdate={() => void remember()} onPause={() => void remember(true)} onEnded={() => void remember(true)} /><div className="flex flex-wrap items-center gap-2"><Button variant="outline" size="sm" className="gap-1 rounded-full" onClick={() => jump(-15)} aria-label="Back 15 seconds"><RotateCcw className="h-4 w-4" />15s</Button><Button variant="outline" size="sm" className="gap-1 rounded-full" onClick={() => jump(15)} aria-label="Forward 15 seconds"><RotateCw className="h-4 w-4" />15s</Button><div role="group" aria-label="Playback speed" className="flex gap-1 ml-auto">{[0.75, 1, 1.25, 1.5, 2].map(r => <Button key={r} size="sm" variant={speed === r ? 'default' : 'ghost'} aria-pressed={speed === r} className="rounded-full px-3" onClick={() => { setSpeed(r); if (audio.current) audio.current.playbackRate = r; }}>{r}×</Button>)}</div></div></div>}
    <Input aria-label="Search audiobooks" placeholder="Search audiobooks" value={search} onChange={e => setSearch(e.target.value)} className="h-12 rounded-full bg-card" />
    {books.isLoading ? <div role="status" aria-label="Loading audiobooks" className="py-10 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
      : books.isError ? <div role="alert" className="space-y-3"><p>Could not load the audiobooks.</p><Button variant="outline" onClick={() => books.refetch()}>Retry</Button></div>
      : !shown.length ? <p className="home-card p-5 text-sm text-muted-foreground">{search ? 'No audiobook matches that search.' : 'No audiobooks are stored yet.'}</p>
      : <ul className="space-y-2">{shown.map(({ title, file }) => <li key={file.name}><Button variant="ghost" disabled={opening === title} onClick={() => play(title, file.name)} aria-label={`Play ${title}`} className={`home-card w-full h-auto min-h-16 justify-start gap-3 px-4 py-3 text-left whitespace-normal ${playing?.title === title ? 'border-primary' : ''}`}><span className="grid place-items-center h-10 w-10 rounded-full bg-secondary shrink-0">{opening === title ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 text-primary" />}</span><span className="min-w-0"><span className="block font-semibold break-words">{title}</span><span className="block text-xs font-normal text-muted-foreground mt-0.5">Silozi audiobook{size(file.metadata?.size) && ` · ${size(file.metadata?.size)}`}{progress.data?.[file.name]?.percent ? ` · ${progress.data[file.name].percent}% listened` : ''}</span></span></Button></li>)}</ul>}
  </section>;
}
