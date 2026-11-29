import { useState } from 'react';
import { Users, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function JoinClass() {
  const [code,setCode] = useState('');
  const [busy,setBusy] = useState(false);
  const [joined,setJoined] = useState(false);
  return <div className="mx-auto max-w-sm space-y-5 py-8"><Users className="h-10 w-10 text-primary" /><h2 className="text-2xl font-semibold">{joined ? 'You’re in' : 'Join your class'}</h2>{joined ? <p className="text-muted-foreground">Your teacher can now see you on the class roster.</p> : <><Input aria-label="Class join code" placeholder="Class code" value={code} maxLength={6} onChange={event=>setCode(event.target.value.toUpperCase())} className="uppercase font-mono" /><Button disabled={code.trim().length !== 6 || busy} className="w-full gap-2" onClick={async()=>{setBusy(true);try{const {error}=await supabase.rpc('join_class_with_code',{_code:code});if(error)throw error;setJoined(true);toast.success('Class joined');}catch(error){toast.error(error instanceof Error?error.message:'Could not join this class');}finally{setBusy(false);}}}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}Join class</Button></>}{joined && <Check className="h-6 w-6 text-primary" />}</div>;
}