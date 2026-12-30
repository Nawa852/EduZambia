import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Headphones, Loader2, Play } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { uniqueAudiobooks } from '@/lib/simulationQuiz';

const BUCKET = 'silozi-books', FOLDER = 'Audio-Books';
const size = (bytes?: number) => (bytes ? `${Math.round(bytes / 1048576)} MB` : '');

export default function Audiobooks() {
  const [search, setSearch] = useState('');
  const [playing, setPlaying] = useState<{ title: string; url: string } | null>(null);
  const [opening, setOpening] = useState('');
  const books = useQuery({ queryKey: ['audiobooks'], queryFn: async () => { const { data, error } = await supabase.storage.from(BUCKET).list(FOLDER, { limit: 1000, sortBy: { column: 'name', order: 'asc' } }); if (error) throw error; return uniqueAudiobooks(data); } });
  const play = async (title: string, name: string) => {
    setOpening(title);
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(`${FOLDER}/${name}`, 6 * 3600);
    setOpening('');
    if (error || !data) { toast.error('Could not open this audiobook'); return; }
    setPlaying({ title, url: data.signedUrl });
  };
  const shown = (books.data ?? []).filter(b => b.title.toLowerCase().includes(search.trim().toLowerCase()));
  return <section aria-label="Audiobooks" className="space-y-4">
    {playing && <div className="home-card p-4 space-y-3 sticky top-2 z-10"><p className="font-semibold flex items-center gap-2"><Headphones className="h-5 w-5 text-primary shrink-0" />{playing.title}</p><audio key={playing.url} controls autoPlay src={playing.url} className="w-full" aria-label={`${playing.title} player`} /></div>}
    <Input aria-label="Search audiobooks" placeholder="Search audiobooks" value={search} onChange={e => setSearch(e.target.value)} className="h-12 rounded-full bg-card" />
    {books.isLoading ? <div role="status" aria-label="Loading audiobooks" className="py-10 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
      : books.isError ? <div role="alert" className="space-y-3"><p>Could not load the audiobooks.</p><Button variant="outline" onClick={() => books.refetch()}>Retry</Button></div>
      : !shown.length ? <p className="home-card p-5 text-sm text-muted-foreground">{search ? 'No audiobook matches that search.' : 'No audiobooks are stored yet.'}</p>
      : <ul className="space-y-2">{shown.map(({ title, file }) => <li key={file.name}><Button variant="ghost" disabled={opening === title} onClick={() => play(title, file.name)} aria-label={`Play ${title}`} className={`home-card w-full h-auto min-h-16 justify-start gap-3 px-4 py-3 text-left whitespace-normal ${playing?.title === title ? 'border-primary' : ''}`}><span className="grid place-items-center h-10 w-10 rounded-full bg-secondary shrink-0">{opening === title ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 text-primary" />}</span><span className="min-w-0"><span className="block font-semibold break-words">{title}</span><span className="block text-xs font-normal text-muted-foreground mt-0.5">Silozi audiobook{size(file.metadata?.size) && ` · ${size(file.metadata?.size)}`}</span></span></Button></li>)}</ul>}
  </section>;
}
