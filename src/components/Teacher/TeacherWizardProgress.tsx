export default function TeacherWizardProgress({step,total=3}:{step:number;total?:number}) {
  return <div className="space-y-2"><div className="flex gap-2" aria-hidden="true">{Array.from({length:total},(_,index)=><div key={index} className={`h-1 flex-1 rounded-full ${index<step?'bg-primary':'bg-muted'}`} />)}</div><p className="text-xs text-muted-foreground">Step {step} of {total}</p></div>;
}