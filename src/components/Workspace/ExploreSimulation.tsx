import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { RotateCcw, Play, Pause, Layers, BookOpen, ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import { quizCorrect, simulationQuiz } from '@/lib/simulationQuiz';

export type SimulationKind = 'cell' | 'chemistry' | 'solar' | 'body' | 'atom' | 'dna' | 'earth';
const content = {
  cell: { title:'Cell Explorer', description:'Animal cell · simplified teaching model', parts:[['Nucleus','Stores DNA and coordinates cell activity.'],['Mitochondria','Release usable energy through cellular respiration.'],['Cell membrane','Controls movement of substances into and out of the cell.'],['Cytoplasm','The fluid environment where many cellular reactions occur.']], question:'Which organelle stores most of an animal cell’s DNA?', answer:'Nucleus' },
  chemistry: { title:'Molecule Explorer', description:'Water · H₂O · not to scale', parts:[['Oxygen','Water has one oxygen atom.'],['Hydrogen','Water has two hydrogen atoms.'],['Covalent bonds','Atoms share electrons in the O–H bonds.'],['Shape','The molecule has a bent shape, about 104.5° between the bonds.']], question:'How many hydrogen atoms are in one water molecule?', answer:'2' },
  body: { title:'Human Body Atlas', description:'Major organs · simplified teaching model, not anatomically exact', parts:[['Brain','Nervous system. Controls thought, movement, senses and body functions.'],['Heart','Circulatory system. A muscular pump that moves blood through the lungs and the body.'],['Lungs','Respiratory system. Oxygen enters the blood and carbon dioxide leaves it in the alveoli.'],['Liver','Digestive system. Makes bile, stores glycogen and breaks down toxins.'],['Stomach','Digestive system. Churns food and starts protein digestion with acid and enzymes.'],['Kidneys','Excretory system. Filter blood, remove urea and balance water and salts.'],['Intestines','Digestive system. The small intestine absorbs nutrients; the large intestine absorbs water.'],['Spine','Skeletal system. Supports the body and protects the spinal cord.']], question:'Which organ filters urea from the blood?', answer:'Kidneys' },
  atom: { title:'Atom Explorer', description:'Carbon atom · Bohr model, not to scale', parts:[['Protons','Positive particles in the nucleus. Carbon has 6, which is its atomic number.'],['Neutrons','Neutral particles in the nucleus. Carbon-12 has 6.'],['Electrons','Negative particles that move around the nucleus. Carbon has 6.'],['Energy levels','Carbon has 2 electrons in the first shell and 4 in the second: 2.4.']], question:'How many protons does a carbon atom have?', answer:'6' },
  dna: { title:'DNA Explorer', description:'Double helix · simplified teaching model', parts:[['Backbone','Each strand has a sugar-phosphate backbone.'],['A–T pairs','Adenine always pairs with thymine.'],['G–C pairs','Guanine always pairs with cytosine.'],['Double helix','Two strands twist around each other and carry genetic information.']], question:'Which base pairs with adenine in DNA?', answer:'Thymine' },
  earth: { title:'Earth Layers', description:'Cutaway of Earth · thicknesses not to scale', parts:[['Crust','The thin, solid outer layer we live on.'],['Mantle','Hot, slowly flowing rock beneath the crust; the thickest layer.'],['Outer core','Liquid iron and nickel; its movement produces Earth\u2019s magnetic field.'],['Inner core','A solid ball of iron and nickel at the centre.']], question:'Which layer of the Earth is liquid?', answer:'Outer core' },
  solar: { title:'Solar System Explorer', description:'Simplified orbital model · sizes and distances not to scale', parts:[['Sun','The star at the centre of our solar system.'],['Earth','The third planet from the Sun; an orbit takes about 365.25 days.'],['Mars','The fourth planet from the Sun.'],['Jupiter','The largest planet in the solar system.']], question:'Which planet is third from the Sun?', answer:'Earth' },
};
export default function ExploreSimulation({ kind, onStudy }: { kind:SimulationKind; onStudy:(text:string)=>void }) {
  const host=useRef<HTMLDivElement>(null);
  const controlsRef=useRef<OrbitControls | null>(null);
  const running=useRef(true);
  const rootRef=useRef<THREE.Group | null>(null);
  const spread=useRef(0);
  const [playing,setPlaying]=useState(true);
  const [cut,setCut]=useState(false);
  const [selected,setSelected]=useState(0);
  const [failed,setFailed]=useState(false);
  const [tour,setTour]=useState(false);
  const [qi,setQi]=useState(0);
  const [picked,setPicked]=useState<string|null>(null);
  const [score,setScore]=useState(0);
  const onPick=useRef<(part:number)=>void>(()=>{});
  const info=content[kind];
  useEffect(()=>{running.current=playing;},[playing]);
  useEffect(()=>{
    const el=host.current;if(!el)return;
    let renderer:THREE.WebGLRenderer;
    try {renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setFailed(true);return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));el.appendChild(renderer.domElement);
    const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(42,1,0.1,100);camera.position.set(0,2,kind==='solar'?15:kind==='body'?9:8);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=4;controls.maxDistance=22;controlsRef.current=controls;
    scene.add(new THREE.AmbientLight(0xffffff,2));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(4,6,8);scene.add(light);
    const root=new THREE.Group();scene.add(root);rootRef.current=root;const movers:THREE.Object3D[]=[];
    const sphere=(r:number,color:number,x:number,y:number,z:number,opacity=1)=>{
      const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,40,32),new THREE.MeshStandardMaterial({color,roughness:0.35,metalness:0.1,transparent:opacity<1,opacity,side:THREE.DoubleSide}));mesh.position.set(x,y,z);root.add(mesh);return mesh;
    };
    const rod=(from:THREE.Vector3,to:THREE.Vector3,r:number,color:number,part:number)=>{const d=to.clone().sub(from);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),16),new THREE.MeshStandardMaterial({color,roughness:.5}));m.position.copy(from.clone().add(to).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.userData.part=part;root.add(m);return m;};
    let heart:THREE.Mesh|null=null;
    if(kind==='body'){
      root.position.y=-.9;
      if(!cut){sphere(.62,0xd9a27e,0,2.55,0,.14);sphere(1,0xd9a27e,0,.4,0,.14).scale.set(1.15,1.9,.7);}
      const brain=sphere(.42,0xe7a3b4,0,2.6,0);brain.scale.set(1,.85,1.15);brain.userData.part=0;
      heart=sphere(.27,0xc93a3a,.18,1.15,.22);heart.userData.part=1;
      for(const x of [-1,1]){const lung=sphere(.42,0xe89aa0,x*.55,1.2,0);lung.scale.set(.8,1.5,.8);lung.userData.part=2;}
      const liver=sphere(.42,0x8a3b2a,-.35,.35,.15);liver.scale.set(1.5,.6,.8);liver.userData.part=3;
      const stomach=sphere(.3,0xe2b07a,.42,.3,.2);stomach.scale.set(1.1,.8,.8);stomach.userData.part=4;
      for(const x of [-1,1]){const kidney=sphere(.17,0x7a2f3a,x*.45,-.15,-.25);kidney.scale.set(.7,1.2,.7);kidney.userData.part=5;}
      const gut=new THREE.Mesh(new THREE.TorusKnotGeometry(.42,.11,120,12,2,5),new THREE.MeshStandardMaterial({color:0xe6a58c,roughness:.5}));gut.position.set(0,-.8,.1);gut.scale.set(1.2,.8,.6);gut.userData.part=6;root.add(gut);
      rod(new THREE.Vector3(0,-1.2,-.45),new THREE.Vector3(0,2.1,-.45),.08,0xeee6d2,7);
    }else if(kind==='atom'){
      for(let i=0;i<12;i++){const v=new THREE.Vector3().setFromSphericalCoords(.32,Math.acos(1-2*(i+.5)/12),i*2.4);sphere(.2,i%2?0x9aa3ad:0xe55e53,v.x,v.y,v.z).userData.part=i%2?1:0;}
      [[1.6,2],[2.7,4]].forEach(([d,n],shell)=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(d,.012,8,100),new THREE.MeshBasicMaterial({color:0x808080}));ring.rotation.x=Math.PI/2;ring.userData.part=3;root.add(ring);
        for(let i=0;i<n;i++){const e=sphere(.13,0x59aee4,d,0,0);e.userData={orbit:d,speed:1.4/(shell+1),angle:i*Math.PI*2/n,part:2};movers.push(e);}});
    }else if(kind==='dna'){
      for(let i=0;i<22;i++){const a=i*.55,y=(i-10.5)*.3;const p1=new THREE.Vector3(Math.cos(a),y,Math.sin(a)),p2=new THREE.Vector3(-Math.cos(a),y,-Math.sin(a));
        sphere(.16,0x4f7fd6,p1.x,p1.y,p1.z).userData.part=0;sphere(.16,0x4f7fd6,p2.x,p2.y,p2.z).userData.part=0;
        const mid=new THREE.Vector3(0,y,0);const at=i%2===0;rod(p1,mid,.06,at?0xe5a03a:0x58b56b,at?1:2);rod(mid,p2,.06,at?0xd7574f:0x9a62d1,at?1:2);}
      root.scale.setScalar(.8);
    }else if(kind==='earth'){
      [[2.2,0x4d9b63],[2.02,0xd9783a],[1.25,0xf0b23b]].forEach(([r,c],i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,48,36,0,Math.PI*1.5),new THREE.MeshStandardMaterial({color:c,roughness:.6,side:THREE.DoubleSide}));m.userData.part=i;root.add(m);});
      sphere(.6,0xfbe9a6,0,0,0).userData.part=3;root.rotation.y=-.9;
    }else if(kind==='cell'){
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
    let downX=0,downY=0;const down=(event:PointerEvent)=>{downX=event.clientX;downY=event.clientY;};el.addEventListener('pointerdown',down);
    const pick=(event:PointerEvent)=>{if(Math.hypot(event.clientX-downX,event.clientY-downY)>6)return;const bounds=el.getBoundingClientRect();pointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(root.children).find(h=>typeof h.object.userData.part==='number');if(hit){setSelected(hit.object.userData.part);onPick.current(hit.object.userData.part);}};el.addEventListener('pointerup',pick);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let id=0;let previous=performance.now();
    const frame=(now:number)=>{const dt=Math.min((now-previous)/1000,.04);previous=now;
      if(running.current&&!reduced){if(kind==='solar'||kind==='atom')movers.forEach(m=>{m.userData.angle+=dt*m.userData.speed;m.position.set(Math.cos(m.userData.angle)*m.userData.orbit,0,Math.sin(m.userData.angle)*m.userData.orbit);});else root.rotation.y+=dt*.18;if(heart){const beat=1+.08*Math.sin(now/170);heart.scale.set(beat,1.2*beat,.9*beat);}}
      if(kind==='cell')movers.forEach((m,i)=>{const a=i*Math.PI*2/7;m.position.x=Math.cos(a)*(1.5+spread.current);m.position.y=Math.sin(a)*(1.4+spread.current);});
      controls.update();renderer.render(scene,camera);id=requestAnimationFrame(frame);};id=requestAnimationFrame(frame);
    return()=>{cancelAnimationFrame(id);observer.disconnect();el.removeEventListener('pointerup',pick);el.removeEventListener('pointerdown',down);controls.dispose();root.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose());}});renderer.dispose();renderer.domElement.remove();rootRef.current=null;};
  },[kind,cut]);
  useEffect(()=>{setSelected(0);setTour(false);setQi(0);setPicked(null);setScore(0);},[kind]);
  useEffect(()=>{rootRef.current?.traverse(obj=>{if(obj instanceof THREE.Mesh&&obj.material instanceof THREE.MeshStandardMaterial&&typeof obj.userData.part==='number'){const m=obj.material;if(m.userData.base==null)m.userData.base=m.opacity;m.emissive.setHex(obj.userData.part===selected?0x555555:0);const dim=tour&&obj.userData.part!==selected;m.transparent=dim||m.userData.base<1;m.opacity=dim?Math.min(.18,m.userData.base):m.userData.base;m.needsUpdate=true;}});},[selected,kind,cut,tour]);
  const quiz=simulationQuiz[kind];const item=quiz[qi];const finding=item?.find!=null&&picked===null;
  const answerWith=(value:string)=>{if(!item||picked!==null)return;setPicked(value);if(quizCorrect(item,value))setScore(n=>n+1);};
  onPick.current=part=>{if(finding&&!tour)answerWith(String(part));};
  return <div className="space-y-4"><header><h2 className="text-xl font-semibold">{info.title}</h2><p className="text-xs text-muted-foreground mt-1">{info.description}</p></header>
    <div className="relative"><div ref={host} className="simulation-surface w-full h-[min(55dvh,520px)] min-h-72 touch-none" aria-label={`${info.title} interactive 3D model`} />{failed&&<p role="alert" className="absolute inset-0 flex items-center justify-center">3D is unavailable on this device. The learning notes remain available below.</p>}<div className="absolute right-3 top-3 flex gap-2"><Button size="icon" variant="secondary" aria-label={playing?'Pause animation':'Play animation'} onClick={()=>setPlaying(!playing)}>{playing?<Pause className="h-4 w-4" />:<Play className="h-4 w-4" />}</Button><Button size="icon" variant="secondary" aria-label="Reset view" onClick={()=>controlsRef.current?.reset()}><RotateCcw className="h-4 w-4" /></Button>{(kind==='cell'||kind==='body')&&<Button size="icon" variant="secondary" aria-label={kind==='body'?'Hide skin':'Cut open cell'} aria-pressed={cut} onClick={()=>setCut(!cut)}><Layers className="h-4 w-4" /></Button>}</div></div>
    {kind==='cell'&&<div className="flex gap-4 items-center"><label className="text-sm shrink-0">Spread parts</label><Slider aria-label="Spread cell parts" min={0} max={1} step={.05} defaultValue={[0]} onValueChange={v=>{spread.current=v[0]||0;}} /></div>}
    {tour?<section aria-label="Guided tour" className="home-card p-4 space-y-3"><p className="text-xs text-muted-foreground">Step {selected+1} of {info.parts.length}</p><h3 className="text-lg font-semibold">{info.parts[selected]?.[0]}</h3><p className="text-sm leading-relaxed">{info.parts[selected]?.[1]}</p><div className="h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary" style={{width:`${(selected+1)/info.parts.length*100}%`}} /></div><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Previous step" disabled={!selected} onClick={()=>setSelected(selected-1)}><ChevronLeft className="h-4 w-4" /></Button>{selected<info.parts.length-1?<Button className="flex-1 gap-2" onClick={()=>setSelected(selected+1)}>Next<ChevronRight className="h-4 w-4" /></Button>:<Button className="flex-1" onClick={()=>{setTour(false);document.getElementById('simulation-quiz')?.scrollIntoView({behavior:'smooth'});}}>Finish and take the quiz</Button>}<Button variant="ghost" onClick={()=>setTour(false)}>Exit</Button></div></section>
    :<><Button variant="outline" className="w-full gap-2 rounded-full" onClick={()=>{setSelected(0);setTour(true);}}><Compass className="h-4 w-4" />Start guided tour</Button>
    {!finding&&<><div className="flex flex-wrap gap-2">{info.parts.map(([name],i)=><Button key={name} variant={selected===i?'secondary':'ghost'} onClick={()=>setSelected(i)}>{name}</Button>)}</div><p className="text-sm leading-relaxed">{info.parts[selected]?.[1]}</p></>}</>}
    <section id="simulation-quiz" aria-label="Quiz" className="border-t border-border pt-4 space-y-3"><div className="flex items-center justify-between"><h3 className="font-semibold">Quiz</h3><span className="text-sm text-muted-foreground">{item?`Question ${qi+1} of ${quiz.length}`:`Score ${score}/${quiz.length}`}</span></div>
      {item?<><p className="text-sm font-medium">{item.q}</p>
        {item.find!=null?<p className="text-sm text-muted-foreground">{picked===null?(tour?'Exit the tour, then tap the model to answer.':'Tap the 3D model to answer.'):''}{picked===null&&<Button variant="link" className="h-auto p-0 ml-2" onClick={()=>answerWith('skip')}>Skip</Button>}</p>:<div className="grid gap-2 sm:grid-cols-2">{item.options!.map(o=><Button key={o} variant="outline" disabled={picked!==null} aria-pressed={picked===o} onClick={()=>answerWith(o)} className={`h-auto min-h-11 justify-start whitespace-normal text-left ${picked!==null&&o===item.answer?'border-success text-success':picked===o?'border-destructive text-destructive':''}`}>{o}</Button>)}</div>}
        {picked!==null&&<><p role="status" className="text-sm font-medium">{quizCorrect(item,picked)?'Correct!':`Not quite — the answer is ${item.answer}.`}</p><Button onClick={()=>{setPicked(null);setQi(qi+1);}}>{qi<quiz.length-1?'Next question':'See my score'}</Button></>}</>
      :<><p role="status" className="text-lg font-semibold">You scored {score} out of {quiz.length}.</p><p className="text-sm text-muted-foreground">{score===quiz.length?'Full marks — well done.':'Take the guided tour again, then retry.'}</p><Button variant="outline" onClick={()=>{setQi(0);setScore(0);setPicked(null);}}>Retry quiz</Button></>}
    </section>
    <Button className="gap-2" onClick={()=>onStudy(`${info.title}\n${info.parts.map(([a,b])=>`${a}: ${b}`).join('\n')}`)}><BookOpen className="h-4 w-4" />Create study set</Button>
  </div>;
}