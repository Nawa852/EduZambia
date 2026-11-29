import { useState } from 'react';
import { Button } from '@/components/ui/button';
import cellImage from '@/assets/study-app-cell.jpg';
import chemistryImage from '@/assets/study-app-chemistry.jpg';
import solarImage from '@/assets/study-app-solar.jpg';
import toolsImage from '@/assets/study-app-tools.jpg';
import type { SimulationKind } from './ExploreSimulation';

const simulations: {id:SimulationKind;title:string;subject:string;description:string;image:string}[] = [
  {id:'cell',title:'Cell Explorer',subject:'Biology',description:'Turn and cut open an animal cell, explore its organelles, then test yourself.',image:cellImage},
  {id:'chemistry',title:'Molecule Explorer',subject:'Chemistry',description:'Explore a water molecule, its atoms, bonds and bent shape in 3D.',image:chemistryImage},
  {id:'solar',title:'Solar System Explorer',subject:'Science',description:'Follow planetary orbits, explore the planets and check what you know.',image:solarImage},
];
export default function WorkspaceApps({ tools, onTool, onSimulation }: { tools:{id:string;title:string;subtitle:string}[];onTool:(id:string)=>void;onSimulation:(id:SimulationKind)=>void }) {
  const [filter,setFilter]=useState('all');
  return <section aria-label="Apps" className="space-y-6">
    <div className="flex gap-2" aria-label="Apps filter">{[['all','All'],['tools','📝 Tools'],['simulations','🧪 Simulations']].map(([id,label])=><Button key={id} variant={filter===id?'secondary':'outline'} aria-pressed={filter===id} className="rounded-full px-5" onClick={()=>setFilter(id)}>{label}</Button>)}</div>
    <div className="grid gap-5 sm:grid-cols-2">
      {filter!=='tools'&&simulations.map(s=><Button key={s.id} variant="outline" onClick={()=>onSimulation(s.id)} className="h-auto w-full p-0 flex-col items-stretch text-left whitespace-normal overflow-hidden rounded-lg bg-card"><div className="relative aspect-[2/1] w-full overflow-hidden"><img src={s.image} alt={`${s.title} teaching model`} className="w-full h-full object-cover" /><span className="absolute left-3 top-3 text-xs bg-background/90 text-foreground rounded-full px-3 py-1">{s.subject}</span></div><span className="p-5 block"><span className="text-xl font-semibold block">{s.title}</span><span className="mt-2 text-sm text-muted-foreground block font-normal leading-relaxed">{s.description}</span></span></Button>)}
      {filter!=='simulations'&&tools.map(t=><Button key={t.id} variant="outline" onClick={()=>onTool(t.id)} className="h-auto w-full p-0 flex-col items-stretch text-left whitespace-normal overflow-hidden rounded-lg bg-card"><div className="relative aspect-[2/1] w-full overflow-hidden"><img src={toolsImage} alt="Notebooks, flashcards and pencil" className="w-full h-full object-cover" /><span className="absolute left-3 top-3 text-xs bg-background/90 text-foreground rounded-full px-3 py-1">Tool</span></div><span className="p-5 block"><span className="text-xl font-semibold block">{t.title}</span><span className="mt-2 text-sm text-muted-foreground block font-normal leading-relaxed">{t.subtitle}</span></span></Button>)}
    </div>
  </section>;
}