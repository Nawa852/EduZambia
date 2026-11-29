import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/components/Auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { GraduationCap, BookOpen, Users, School, ArrowRight, ArrowLeft, Check, Loader2 } from 'lucide-react';
import logo from '@/assets/brandLogo';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];
const roles: { value: AppRole; label: string; icon: React.ElementType; description: string; home: string }[] = [
  { value: 'student', label: 'Learner', icon: GraduationCap, description: 'A space for your studies.', home: '/dashboard' },
  { value: 'teacher', label: 'Teacher', icon: BookOpen, description: 'A space for your teaching.', home: '/teacher' },
  { value: 'guardian', label: 'Parent or guardian', icon: Users, description: 'Stay close to their learning.', home: '/family' },
  { value: 'institution', label: 'School', icon: School, description: 'Bring your school together.', home: '/admin' },
];

const ChooseRolePage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selected, setSelected] = useState<AppRole>('student');
  const [personalise, setPersonalise] = useState(false);
  const [name, setName] = useState(user?.user_metadata?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState('');
  const role = roles.find(item => item.value === selected) ?? roles[0];

  const finish = async () => {
    if (!user || saving) return;
    setSaving(true);
    setFailure('');
    try {
      const { data, error } = await supabase.from('profiles').update({
        role: selected,
        full_name: name.trim() || user.user_metadata?.full_name || null,
        preferred_language: localStorage.getItem('synapse-lang') || 'English',
        updated_at: new Date().toISOString(),
      }).eq('id', user.id).select('id').single();
      if (error) throw error;
      if (!data) throw new Error('Your profile could not be saved. Please try again.');
      localStorage.removeItem('edu-zambia-profile-cache');
      localStorage.setItem('edu-zambia-user-type', selected);
      localStorage.removeItem('edu-zambia-needs-role');
      localStorage.removeItem('edu-zambia-show-tour');
      toast({ title: 'Your space is ready.' });
      window.location.replace(role.home);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Could not save your profile. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      <header className="flex items-center justify-between px-6 py-6 sm:px-10 border-b border-border/60">
        <Link to="/" className="flex items-center gap-2.5 font-semibold text-lg"><img src={logo} alt="" className="h-8 w-8 object-contain" />Synapse</Link>
        <span className="text-xs text-muted-foreground">Your learning, connected.</span>
      </header>
      <main className="flex-1 w-full max-w-xl mx-auto px-6 py-12 sm:py-20">
        <div className="flex items-center gap-2 mb-10" aria-label={personalise ? 'Welcome screen 2 of 2' : 'Welcome screen 1 of 2'}>
          <span className="h-1 w-10 rounded-full bg-primary" /><span className={`h-1 w-10 rounded-full ${personalise ? 'bg-primary' : 'bg-muted'}`} />
          <span className="ml-3 text-xs text-muted-foreground">{personalise ? 'A personal touch' : 'Your space'}</span>
        </div>
        {personalise ? (
          <>
            <div className="h-14 w-14 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-6"><role.icon className="h-7 w-7" strokeWidth={1.5} /></div>
            <h1 className="text-3xl sm:text-4xl font-semibold leading-tight">Make yourself at home.</h1>
            <p className="mt-3 text-muted-foreground">Welcome to your {role.label.toLowerCase()} space.</p>
            <form onSubmit={event => { event.preventDefault(); void finish(); }} className="mt-10 space-y-6">
              <div className="space-y-3"><Label htmlFor="welcome-name">What should we call you? <span className="text-muted-foreground font-normal">(optional)</span></Label><Input id="welcome-name" autoComplete="name" placeholder="Your name" value={name} onChange={event => setName(event.target.value)} className="h-12 bg-muted/30" maxLength={100} /></div>
              {failure && <p role="alert" className="text-sm text-destructive">{failure}</p>}
              <Button type="submit" disabled={saving} className="w-full h-12 gap-3">{saving ? <><Loader2 className="h-4 w-4 animate-spin" />Opening your space…</> : <>Let's begin<ArrowRight className="h-4 w-4" /></>}</Button>
              <div className="flex justify-between"><Button type="button" variant="ghost" disabled={saving} onClick={() => setPersonalise(false)} className="gap-2"><ArrowLeft className="h-4 w-4" />Back</Button><Button type="button" variant="ghost" disabled={saving} onClick={() => void finish()}>Skip for now</Button></div>
            </form>
          </>
        ) : (
          <>
            <h1 className="text-3xl sm:text-4xl font-semibold leading-tight">A fresh space.<br />For what comes next.</h1>
            <p className="mt-4 text-muted-foreground">How will you use Synapse?</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8" role="group" aria-label="Choose your role">
              {roles.map(item => <Button key={item.value} variant="outline" aria-pressed={selected === item.value} onClick={() => setSelected(item.value)} className={`h-auto min-h-36 p-5 flex flex-col items-start justify-start gap-4 whitespace-normal text-left rounded-lg ${selected === item.value ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'bg-background'}`}><span className="flex w-full items-center justify-between"><item.icon className={`h-6 w-6 ${selected === item.value ? 'text-primary' : 'text-muted-foreground'}`} strokeWidth={1.5} />{selected === item.value && <Check className="h-4 w-4 text-primary" />}</span><span><span className="block font-semibold">{item.label}</span><span className="block text-xs font-normal text-muted-foreground mt-1.5">{item.description}</span></span></Button>)}
            </div>
            <Button onClick={() => setPersonalise(true)} className="w-full h-12 mt-8 gap-3">Continue as {role.label.toLowerCase()}<ArrowRight className="h-4 w-4" /></Button>
          </>
        )}
      </main>
      <footer className="px-6 py-6 text-center text-xs text-muted-foreground">Made for learning in Zambia.</footer>
    </div>
  );
};
export default ChooseRolePage;
