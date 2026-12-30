import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import PastPaperLibrary from './PastPaperLibrary';
import PastPaperSearch from './PastPaperSearch';
export default function PastPaperArchive(){
 const stats=useQuery({queryKey:['ecz-archive-counts'],queryFn:async()=>{const [p,q]=await Promise.all([supabase.from('past_papers').select('id',{count:'exact',head:true}),supabase.from('ecz_paper_questions').select('id',{count:'exact',head:true}).eq('review_status','reviewed')]);if(p.error)throw p.error;if(q.error)throw q.error;return {papers:p.count??0,questions:q.count??0};}});
 return <div className="space-y-6"><PastPaperLibrary/>
  <details className="home-card p-5"><summary className="font-semibold cursor-pointer">Search questions by topic and year</summary><div className="mt-4"><PastPaperSearch/></div></details>
  <details className="home-card p-5"><summary className="font-semibold cursor-pointer">Coverage</summary><p className="mt-3">{stats.isLoading?'Checking coverage…':stats.isError?'Coverage count unavailable':`${stats.data?.papers} catalogue-linked papers · ${stats.data?.questions} reviewed questions`}</p><p className="text-sm text-muted-foreground mt-2">Not a complete historical archive. Catalogue labels are not cover verification. Grade 7 and Grade 9 papers, most answers, diagrams and official marking schemes remain gaps. Only reviewed answers are shown.</p></details>
 </div>;
}
