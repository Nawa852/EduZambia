import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Loader2, School, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useProfile, type Profile } from '@/hooks/useProfile';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const asText = (value: string[] | null | undefined) => (value || []).join(', ');

export default function TeacherSetupWizard({ open, onOpenChange }: Props) {
  const { profile, updateProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '', ts_number: '', school: '', school_emis_number: '', province: '',
    phone: '', teacher_qualification: '', years_experience: '', subjects_taught: '', grades_taught: '',
  });

  useEffect(() => {
    if (!open || !profile) return;
    setStep(1);
    setForm({
      full_name: profile.full_name || '',
      ts_number: profile.ts_number || '',
      school: profile.school || profile.institution_name || '',
      school_emis_number: profile.school_emis_number || '',
      province: profile.province || '',
      phone: profile.phone || '',
      teacher_qualification: profile.teacher_qualification || '',
      years_experience: profile.years_experience?.toString() || '',
      subjects_taught: asText(profile.subjects_taught),
      grades_taught: asText(profile.grades_taught),
    });
  }, [open, profile]);

  const set = (key: keyof typeof form, value: string) => setForm(previous => ({ ...previous, [key]: value }));
  const save = async () => {
    if (!form.full_name.trim() || !form.school.trim()) {
      toast.error('Add your name and school so documents have the correct identity.');
      setStep(1);
      return;
    }
    if (form.years_experience && (!Number.isInteger(Number(form.years_experience)) || Number(form.years_experience) < 0 || Number(form.years_experience) > 70)) {
      toast.error('Years of experience must be a whole number from 0 to 70.');
      return;
    }
    setSaving(true);
    const updates: Partial<Profile> = {
      full_name: form.full_name.trim(),
      ts_number: form.ts_number.trim() || null,
      school: form.school.trim(),
      institution_name: form.school.trim(),
      school_emis_number: form.school_emis_number.trim() || null,
      province: form.province.trim() || null,
      phone: form.phone.trim() || null,
      teacher_qualification: form.teacher_qualification.trim() || null,
      years_experience: form.years_experience ? Number(form.years_experience) : null,
      subjects_taught: form.subjects_taught.split(',').map(value => value.trim()).filter(Boolean),
      grades_taught: form.grades_taught.split(',').map(value => value.trim()).filter(Boolean),
      teacher_setup_complete: true,
    };
    const result = await updateProfile(updates);
    setSaving(false);
    if (!result.success) { toast.error('Could not save teacher setup. Please try again.'); return; }
    toast.success('Teacher details saved and ready for your documents');
    onOpenChange(false);
  };

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="teacher-workspace max-w-xl max-h-[92dvh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Teacher setup</DialogTitle>
        <DialogDescription>Enter this once. Synapse will reuse it on plans, schemes, assessments and reports.</DialogDescription>
      </DialogHeader>
      <div className="flex items-center gap-2 text-xs text-muted-foreground" aria-label={`Teacher setup step ${step} of 2`}>
        <span className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
        <span className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
        <span>{step} of 2</span>
      </div>
      {step === 1 ? <section className="space-y-4">
        <div className="flex items-center gap-3 py-2"><UserRound className="h-5 w-5 text-primary" /><div><h3 className="font-semibold">You and your school</h3><p className="text-sm text-muted-foreground">Used in document headers, never as proof of official accreditation.</p></div></div>
        <Label className="block space-y-2">Full name<Input aria-label="Teacher full name" value={form.full_name} onChange={event => set('full_name', event.target.value)} autoComplete="name" /></Label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Label className="block space-y-2">TS number <span className="font-normal text-muted-foreground">(if issued)</span><Input aria-label="TS number" value={form.ts_number} onChange={event => set('ts_number', event.target.value)} /></Label>
          <Label className="block space-y-2">Province<Input aria-label="Teacher province" value={form.province} onChange={event => set('province', event.target.value)} /></Label>
        </div>
        <Label className="block space-y-2">School<Input aria-label="Teacher school" value={form.school} onChange={event => set('school', event.target.value)} /></Label>
        <Label className="block space-y-2">School EMIS number <span className="font-normal text-muted-foreground">(optional)</span><Input aria-label="School EMIS number" value={form.school_emis_number} onChange={event => set('school_emis_number', event.target.value)} /></Label>
      </section> : <section className="space-y-4">
        <div className="flex items-center gap-3 py-2"><School className="h-5 w-5 text-primary" /><div><h3 className="font-semibold">Your teaching</h3><p className="text-sm text-muted-foreground">Separate multiple subjects or grades with commas.</p></div></div>
        <Label className="block space-y-2">Phone <span className="font-normal text-muted-foreground">(optional)</span><Input aria-label="Teacher phone" value={form.phone} onChange={event => set('phone', event.target.value)} autoComplete="tel" /></Label>
        <Label className="block space-y-2">Highest teaching qualification<Input aria-label="Teaching qualification" value={form.teacher_qualification} onChange={event => set('teacher_qualification', event.target.value)} placeholder="e.g. Secondary Teachers’ Diploma" /></Label>
        <Label className="block space-y-2">Years of experience<Input aria-label="Years of experience" type="number" min={0} max={70} value={form.years_experience} onChange={event => set('years_experience', event.target.value)} /></Label>
        <Label className="block space-y-2">Subjects taught<Input aria-label="Subjects taught" value={form.subjects_taught} onChange={event => set('subjects_taught', event.target.value)} placeholder="Mathematics, Integrated Science" /></Label>
        <Label className="block space-y-2">Grades or forms taught<Input aria-label="Grades taught" value={form.grades_taught} onChange={event => set('grades_taught', event.target.value)} placeholder="Grade 8, Grade 9" /></Label>
      </section>}
      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        {step === 2 && <Button variant="ghost" onClick={() => setStep(1)} disabled={saving}><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>}
        <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>Finish later</Button>
        {step === 1 ? <Button className="ml-auto" onClick={() => { if (!form.full_name.trim() || !form.school.trim()) { toast.error('Add your name and school to continue.'); return; } setStep(2); }}>Next</Button> : <Button className="ml-auto" onClick={save} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}Save teacher details</Button>}
      </div>
    </DialogContent>
  </Dialog>;
}
