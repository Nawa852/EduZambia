import { lazy, Suspense, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import cellImage from '@/assets/study-app-cell.jpg';
import chemistryImage from '@/assets/study-app-chemistry.jpg';
import solarImage from '@/assets/study-app-solar.jpg';
import toolsImage from '@/assets/study-app-tools.jpg';
import type { SimulationKind } from './ExploreSimulation';

const Resources = lazy(() => import('@/pages/WorkspaceResourcesPage'));

const simulations: {id:SimulationKind;title:string;subject:string;description:string;image?:string;emoji?:string}[] = [
  {id:'body',title:'Human Body Atlas',subject:'Biology',description:'Rotate the body, tap each organ and learn what it does and which system it belongs to.',emoji:'🫀'},
  {id:'cell',title:'Cell Explorer',subject:'Biology',description:'Explore cellular structures interactively in 3D, learn organelle functions and quiz yourself.',image:cellImage},
  {id:'chemistry',title:'Molecule Explorer',subject:'Chemistry',description:'Explore a water molecule, its atoms, bonds and bent shape in 3D.',image:chemistryImage},
  {id:'atom',title:'Atom Explorer',subject:'Chemistry',description:'Watch electrons orbit a carbon nucleus and learn protons, neutrons and shells.',emoji:'⚛️'},
  {id:'dna',title:'DNA Explorer',subject:'Biology',description:'Spin the double helix and see how A–T and G–C base pairs join the strands.',emoji:'🧬'},
  {id:'earth',title:'Earth Layers',subject:'Geography',description:'Look inside a cutaway Earth: crust, mantle, outer core and inner core.',emoji:'🌍'},
  {id:'solar',title:'Solar System Explorer',subject:'Science',description:'Follow planetary orbits, explore the planets and check what you know.',image:solarImage},
];
export default function WorkspaceApps({ tools, onTool, onSimulation }: { tools:{id:string;title:string;subtitle:string}[];onTool:(id:string)=>void;onSimulation:(id:SimulationKind)=>void }) {
  const [filter,setFilter]=useState('all');
  const [params,setParams]=useSearchParams();
  const section=params.get('section')==='resources'?'resources':'apps';
  const choose=(value:string)=>setParams(previous=>{const next=new URLSearchParams(previous);if(value==='apps')next.delete('section');else next.set('section',value);return next;},{replace:true});
  const card='home-card h-auto w-full p-0 flex-col items-stretch text-left whitespace-normal overflow-hidden';
  return <section aria-label="Practice" className="space-y-5">
    <div role="tablist" aria-label="Practice sections" className="grid grid-cols-2 rounded-2xl bg-card border border-border p-1">{[['apps','Apps'],['resources','Resources']].map(([id,label])=><Button key={id} role="tab" aria-selected={section===id} variant="ghost" onClick={()=>choose(id)} className={`h-12 rounded-xl text-base font-semibold ${section===id?'bg-secondary text-foreground':'text-muted-foreground'}`}><span className={section===id?'border-b-2 border-primary pb-0.5':''}>{label}</span></Button>)}</div>
    {section==='resources'?<Suspense fallback={<div role="status" aria-label="Loading resources" className="py-12 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>}><Resources /></Suspense>:<>
    <div className="flex gap-2 overflow-x-auto no-scrollbar" aria-label="Apps filter">{[['all','All'],['tools','📝 Tools'],['simulations','🧪 Simulations']].map(([id,label])=><Button key={id} variant="outline" aria-pressed={filter===id} className={`h-12 rounded-2xl px-6 text-base font-semibold shrink-0 ${filter===id?'bg-secondary text-foreground':'text-muted-foreground'}`} onClick={()=>setFilter(id)}>{label}</Button>)}</div>
    <div className="grid gap-5 sm:grid-cols-2">
      {filter!=='tools'&&simulations.map(s=><Button key={s.id} variant="ghost" onClick={()=>onSimulation(s.id)} className={card}><div className="relative aspect-[12/5] w-full overflow-hidden">{s.image?<img src={s.image} alt={`${s.title} teaching model`} loading="lazy" className="w-full h-full object-cover" />:<span aria-hidden="true" className="grid place-items-center w-full h-full bg-brand-gradient text-7xl">{s.emoji}</span>}<span className="absolute left-4 top-4 text-sm font-semibold bg-background/80 backdrop-blur text-foreground rounded-full px-3 py-1">{s.subject}</span></div><span className="p-5 block"><span className="text-xl font-bold block">{s.title}</span><span className="mt-1.5 text-muted-foreground block font-normal leading-snug">{s.description}</span></span></Button>)}
      {filter!=='simulations'&&tools.map(t=><Button key={t.id} variant="ghost" onClick={()=>onTool(t.id)} className={card}><div className="relative aspect-[12/5] w-full overflow-hidden"><img src={toolsImage} alt="Notebooks, flashcards and pencil" loading="lazy" className="w-full h-full object-cover" /><span className="absolute left-4 top-4 text-sm font-semibold bg-background/80 backdrop-blur text-foreground rounded-full px-3 py-1">Tool</span></div><span className="p-5 block"><span className="text-xl font-bold block">{t.title}</span><span className="mt-1.5 text-muted-foreground block font-normal leading-snug">{t.subtitle}</span></span></Button>)}
    </div></>}
  </section>;
}
