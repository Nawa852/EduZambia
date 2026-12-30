import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { BookOpen, ExternalLink, Play, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { exploreQuery, exploreSubjects } from '@/lib/paperLibrary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Video = { id: string; title: string; description: string; thumbnail: string; duration: string; channelTitle: string; url: string };
const plain = (html: string) => new DOMParser().parseFromString(html, 'text/html').documentElement.textContent || '';

export default function ExploreVideos({ onStudy }: { onStudy: (text: string) => void }) {
  const [params, setParams] = useSearchParams();
  const subject = exploreSubjects.includes(params.get('explore') || '') ? params.get('explore')! : 'All';
  const search = params.get('watch') || '';
  const [draft, setDraft] = useState(search);
  const [playing, setPlaying] = useState<Video | null>(null);
  const set = (key: string, value: string) => setParams(previous => { const next = new URLSearchParams(previous); if (value && value !== 'All') next.set(key, value); else next.delete(key); return next; }, { replace: true });
  const videos = useQuery({
    queryKey: ['explore-videos', subject, search], staleTime: 30 * 60 * 1000, retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('youtube-search', { body: { query: exploreQuery(subject, search), subject: subject === 'All' ? undefined : subject, maxResults: 9 } });
      if (error) throw new Error(error instanceof FunctionsHttpError ? (await error.context.json().catch(() => ({}))).error || 'YouTube search failed' : 'YouTube search failed');
      return ((data?.videos ?? []) as Video[]).map(v => ({ ...v, title: plain(v.title), description: plain(v.description) }));
    },
  });
  const [featured, ...rest] = videos.data ?? [];
  const study = (v: Video) => { setPlaying(null); onStudy(`Video lesson: ${v.title}\nChannel: ${v.channelTitle}\nLink: ${v.url}\n\n${v.description}`); };
  return <section aria-label="Explore" className="space-y-4">
    <h2 className="text-3xl font-bold">Explore</h2>
    <form className="relative" onSubmit={e => { e.preventDefault(); set('watch', draft.trim()); }}><Search className="absolute left-4 top-3.5 h-5 w-5 text-primary" /><Input aria-label="Search videos" placeholder="Search video lessons…" value={draft} onChange={e => setDraft(e.target.value)} className="h-12 rounded-full pl-12 bg-card" /></form>
    <div className="flex gap-2 overflow-x-auto no-scrollbar" aria-label="Explore subjects">{exploreSubjects.map(s => <Button key={s} variant="outline" aria-pressed={subject === s} className={`h-11 rounded-2xl px-5 font-semibold shrink-0 ${subject === s ? 'bg-brand-gradient text-primary-foreground border-transparent' : 'bg-card text-muted-foreground'}`} onClick={() => set('explore', s)}>{s}</Button>)}</div>
    {videos.isLoading ? <div role="status" aria-label="Loading videos" className="home-card aspect-video animate-pulse" />
      : videos.isError ? <div role="alert" className="home-card p-5 space-y-3 text-sm"><p>YouTube could not load videos: {(videos.error as Error).message}.</p><Button variant="outline" onClick={() => videos.refetch()}>Retry</Button></div>
      : !featured ? <p className="home-card p-5 text-sm text-muted-foreground">No videos found. Try another subject or search.</p>
      : <>
        <Button variant="ghost" onClick={() => setPlaying(featured)} aria-label={`Play ${featured.title}`} className="home-card relative block h-auto w-full p-0 overflow-hidden text-left whitespace-normal"><img src={featured.thumbnail} alt="" loading="lazy" className="w-full aspect-video object-cover" /><span className="absolute inset-x-0 bottom-0 p-4 pt-12 bg-gradient-to-t from-background via-background/80 to-transparent"><span className="block text-sm text-muted-foreground">{featured.channelTitle} · {featured.duration}</span><span className="block text-xl font-bold line-clamp-2">{featured.title}</span></span><span className="absolute right-4 top-4 grid place-items-center h-11 w-11 rounded-full bg-background/80"><Play className="h-5 w-5" /></span></Button>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">{rest.map(v => <Button key={v.id} variant="ghost" onClick={() => setPlaying(v)} aria-label={`Play ${v.title}`} className="home-card block h-auto w-56 shrink-0 p-0 overflow-hidden text-left whitespace-normal"><img src={v.thumbnail} alt="" loading="lazy" className="w-full aspect-video object-cover" /><span className="block p-3"><span className="block font-semibold text-sm line-clamp-2">{v.title}</span><span className="block text-xs text-muted-foreground mt-1 truncate">{v.channelTitle} · {v.duration}</span></span></Button>)}</div>
      </>}
    <Dialog open={!!playing} onOpenChange={v => { if (!v) setPlaying(null); }}><DialogContent className="creation-workspace max-w-3xl w-[calc(100%-1rem)] max-h-[92dvh] overflow-y-auto p-4">{playing && <>
      <DialogHeader><DialogTitle className="pr-6 text-left break-words">{playing.title}</DialogTitle><DialogDescription className="text-left">{playing.channelTitle} · {playing.duration}</DialogDescription></DialogHeader>
      <iframe title={playing.title} src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&rel=0`} className="w-full aspect-video rounded-xl bg-muted" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      <div className="grid gap-2 sm:grid-cols-2"><Button className="bg-brand-gradient gap-2 rounded-full h-12" onClick={() => study(playing)}><BookOpen className="h-4 w-4" />Study this video</Button><Button asChild variant="outline" className="gap-2 rounded-full h-12"><a href={playing.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />Open on YouTube</a></Button></div>
      {playing.description && <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">{playing.description}</p>}
    </>}</DialogContent></Dialog>
  </section>;
}
