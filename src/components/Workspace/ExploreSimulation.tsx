import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { RotateCcw, Play, Pause, Layers, BookOpen } from 'lucide-react';

export type SimulationKind = 'cell' | 'chemistry' | 'solar';
const content = {
  cell: { title:'Cell Explorer', description:'Animal cell · simplified teaching model', parts:[['Nucleus','Stores DNA and coordinates cell activity.'],['Mitochondria','Release usable energy through cellular respiration.'],['Cell membrane','Controls movement of substances into and out of the cell.'],['Cytoplasm','The fluid environment where many cellular reactions occur.']], question:'Which organelle stores most of an animal cell’s DNA?', answer:'Nucleus' },
  chemistry: { title:'Molecule Explorer', description:'Water · H₂O · not to scale', parts:[['Oxygen','Water has one oxygen atom.'],['Hydrogen','Water has two hydrogen atoms.'],['Covalent bonds','Atoms share electrons in the O–H bonds.'],['Shape','The molecule has a bent shape, about 104.5° between the bonds.']], question:'How many hydrogen atoms are in one water molecule?', answer:'2' },
  solar: { title:'Solar System Explorer', description:'Simplified orbital model · sizes and distances not to scale', parts:[['Sun','The star at the centre of our solar system.'],['Earth','The third planet from the Sun; an orbit takes about 365.25 days.'],['Mars','The fourth planet from the Sun.'],['Jupiter','The largest planet in the solar system.']], question:'Which planet is third from the Sun?', answer:'Earth' },
};
export default function ExploreSimulation({ kind, onStudy }: { kind:SimulationKind; onStudy:(text:string)=>void }) {
  const host=useRef<HTMLDivElement>(null);
  const controlsRef=useRef<OrbitControls | null>(null);
  const running=useRef(true);
  const spread=useRef(0);
  const [playing,setPlaying]=useState(true);
  const [cut,setCut]=useState(false);
  const [selected,setSelected]=useState(0);
  const [answer,setAnswer]=useState('');
  const [checked,setChecked]=useState(false);
  const [failed,setFailed]=useState(false);
  const info=content[kind];
  useEffect(()=>{running.current=playing;},[playing]);
  useEffect(()=>{
    const el=host.current;if(!el)return;
    let renderer:THREE.WebGLRenderer;
    try {renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setFailed(true);return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));el.appendChild(renderer.domElement);
    const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(42,1,0.1,100);camera.position.set(0,2,kind==='solar'?15:8);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=4;controls.maxDistance=22;controlsRef.current=controls;
    scene.add(new THREE.AmbientLight(0xffffff,2));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(4,6,8);scene.add(light);
    const root=new THREE.Group();scene.add(root);const movers:THREE.Object3D[]=[];
    const sphere=(r:number,color:number,x:number,y:number,z:number,opacity=1)=>{
      const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,40,32),new THREE.MeshStandardMaterial({color,roughness:0.35,metalness:0.1,transparent:opacity<1,opacity,side:THREE.DoubleSide}));mesh.position.set(x,y,z);root.add(mesh);return mesh;
    };
    if(kind==='cell'){
      const outer=sphere(2.15,0xe4b357,0,0,0,0.2);outer.userData.part=2;
      const nucleus=sphere(.78,0xd569b9,0,.05,0);nucleus.userData.part=0;sphere(.25,0x893ba2,0,.05,.55);
      for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const m=sphere(.28,0xe98938,Math.cos(a)*1.5,Math.sin(a)*1.4,.25);m.scale.set(1.7,.75,.9);m.userData.part=1;movers.push(m);}
      if(cut){outer.geometry.dispose();outer.geometry=new THREE.SphereGeometry(2.15,40,32,0,Math.PI*1.5);}
    }else if(kind==='chemistry'){
      sphere(.8,0xe55e53,0,0,0).userData.part=0;
      for(const x of [-1,1]){const h=sphere(.48,0xf1eae2,x*1.25,.97,0);h.userData.part=1;movers.push(h);
        const end=new THREE.Vector3(x*1.25,.97,0);const bond=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,end.length(),20),new THREE.MeshStandardMaterial({color:0xaaaaaa}));bond.position.copy(end.clone().multiplyScalar(.5));bond.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.normalize());bond.userData.part=2;root.add(bond);}
    }else{
      sphere(.85,0xf5b845,0,0,0).userData.part=0;
      const planets=[{r:.16,c:0xada5a0,d:1.5},{r:.24,c:0xd5a76d,d:2.2},{r:.28,c:0x59aee4,d:3},{r:.22,c:0xcd7659,d:3.8},{r:.5,c:0xd6b092,d:5.1},{r:.42,c:0xe5c898,d:6.5}];
      planets.forEach((p,i)=>{const m=sphere(p.r,p.c,p.d,0,0);m.userData={orbit:p.d,speed:.6/(i+1),angle:i,part:i===2?1:i===3?2:i===4?3:0};movers.push(m);
        const ring=new THREE.Mesh(new THREE.RingGeometry(p.d-.01,p.d+.01,100),new THREE.MeshBasicMaterial({color:0x707070,side:THREE.DoubleSide}));ring.rotation.x=Math.PI/2;root.add(ring);});
    }
    const resize=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();};const observer=new ResizeObserver(resize);observer.observe(el);resize();
    const ray=new THREE.Raycaster();const pointer=new THREE.Vector2();
    const pick=(event:PointerEvent)=>{const bounds=el.getBoundingClientRect();pointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(root.children).find(h=>typeof h.object.userData.part==='number');if(hit)setSelected(hit.object.userData.part);};el.addEventListener('pointerup',pick);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let id=0;let previous=performance.now();
    const frame=(now:number)=>{const dt=Math.min((now-previous)/1000,.04);previous=now;
      if(running.current&&!reduced){if(kind==='solar')movers.forEach(m=>{m.userData.angle+=dt*m.userData.speed;m.position.set(Math.cos(m.userData.angle)*m.userData.orbit,0,Math.sin(m.userData.angle)*m.userData.orbit);});else root.rotation.y+=dt*.18;}
      if(kind==='cell')movers.forEach((m,i)=>{const a=i*Math.PI*2/7;m.position.x=Math.cos(a)*(1.5+spread.current);m.position.y=Math.sin(a)*(1.4+spread.current);});
      controls.update();renderer.render(scene,camera);id=requestAnimationFrame(frame);};id=requestAnimationFrame(frame);
    return()=>{cancelAnimationFrame(id);observer.disconnect();el.removeEventListener('pointerup',pick);controls.dispose();root.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose());}});renderer.dispose();renderer.domElement.remove();};
  },[kind,cut]);
  return <div className="space-y-4"><header><h2 className="text-xl font-semibold">{info.title}</h2><p className="text-xs text-muted-foreground mt-1">{info.description}</p></header>
    <div className="relative"><div ref={host} className="simulation-surface w-full h-[min(55dvh,520px)] min-h-72 touch-none" aria-label={`${info.title} interactive 3D model`} />{failed&&<p role="alert" className="absolute inset-0 flex items-center justify-center">3D is unavailable on this device. The learning notes remain available below.</p>}<div className="absolute right-3 top-3 flex gap-2"><Button size="icon" variant="secondary" aria-label={playing?'Pause animation':'Play animation'} onClick={()=>setPlaying(!playing)}>{playing?<Pause className="h-4 w-4" />:<Play className="h-4 w-4" />}</Button><Button size="icon" variant="secondary" aria-label="Reset view" onClick={()=>controlsRef.current?.reset()}><RotateCcw className="h-4 w-4" /></Button>{kind==='cell'&&<Button size="icon" variant="secondary" aria-label="Cut open cell" aria-pressed={cut} onClick={()=>setCut(!cut)}><Layers className="h-4 w-4" /></Button>}</div></div>
    {kind==='cell'&&<div className="flex gap-4 items-center"><label className="text-sm shrink-0">Spread parts</label><Slider aria-label="Spread cell parts" min={0} max={1} step={.05} defaultValue={[0]} onValueChange={v=>{spread.current=v[0]||0;}} /></div>}
    <div className="flex flex-wrap gap-2">{info.parts.map(([name],i)=><Button key={name} variant={selected===i?'secondary':'ghost'} onClick={()=>setSelected(i)}>{name}</Button>)}</div><p className="text-sm leading-relaxed">{info.parts[selected]?.[1]}</p>
    <section className="border-t border-border pt-4 space-y-3"><h3 className="font-semibold">Check your understanding</h3><p className="text-sm">{info.question}</p><input className="w-full rounded-lg bg-background border border-input px-3 py-2 text-sm" aria-label="Simulation answer" value={answer} onChange={e=>{setAnswer(e.target.value);setChecked(false);}} /><Button variant="outline" onClick={()=>setChecked(true)} disabled={!answer.trim()}>Check</Button>{checked&&<p role="status" className="text-sm">{answer.trim().toLowerCase()===info.answer.toLowerCase()?'Correct':`Answer: ${info.answer}`}</p>}</section>
    <Button className="gap-2" onClick={()=>onStudy(`${info.title}\n${info.parts.map(([a,b])=>`${a}: ${b}`).join('\n')}`)}><BookOpen className="h-4 w-4" />Create study set</Button>
  </div>;
}