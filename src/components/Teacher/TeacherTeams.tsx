import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, Copy, FilePlus2, Loader2, LogOut, Share2, Trash2, UserMinus, Users } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createNote, type WorkspaceNote } from '@/lib/notesWorkspace';
import { teacherDocuments } from '@/lib/teacherWorkspace';
import { copyOfShared, normaliseTeamCode, shareableDocument, teamError } from '@/lib/teacherTeams';

const kindNames: Record<string, string> = { 'lesson-plan': 'Lesson plan', scheme: 'Scheme of work', forecast: 'Weekly forecast', record: 'Record of work', assessment: 'Assessment', notes: 'Lesson notes', activities: 'Activity sheet', pictures: 'Picture worksheet', 'content-map': 'Content map', 'analysis-grid': 'Analysis grid', 'work-plan': 'Work plan' };
const day = (value: string) => new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

function TeamPanel({ team, notes, onCopied }: { team: { id: string; name: string; owner_id: string; join_code: string }; notes: WorkspaceNote[]; onCopied: () => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [noteId, setNoteId] = useState('');
  const owner = team.owner_id === user?.id;
  const members = useQuery({ queryKey: ['team-members', team.id], queryFn: async () => { const { data, error } = await supabase.from('teacher_team_members').select('user_id,display_name').eq('team_id', team.id).order('joined_at').order('user_id').limit(100); if (error) throw error; return data; } });
  const docs = useQuery({ queryKey: ['team-documents', team.id], queryFn: async () => { const { data, error } = await supabase.from('teacher_team_documents').select('id,title,kind,shared_by,created_at').eq('team_id', team.id).order('created_at', { ascending: false }).order('id').limit(200); if (error) throw error; return data; } });
  const nameOf = (id: string) => members.data?.find(m => m.user_id === id)?.display_name || 'A colleague';
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ['team-documents', team.id] }), qc.invalidateQueries({ queryKey: ['team-members', team.id] }), qc.invalidateQueries({ queryKey: ['teacher-teams'] })]);
  const fail = (error: unknown) => toast.error(teamError(error));
  const share = useMutation({ mutationFn: async () => { const note = notes.find(n => n.id === noteId); if (!note) throw new Error('Choose a document first.'); const draft = shareableDocument(note); if (typeof draft === 'string') { toast.error(draft); return false; } const { error } = await supabase.from('teacher_team_documents').insert({ ...draft, team_id: team.id, shared_by: user!.id }); if (error) throw error; return true; }, onSuccess: async ok => { if (!ok) return; setNoteId(''); await refresh(); toast.success('Shared with the team'); }, onError: fail });
  const copy = useMutation({ mutationFn: async (id: string) => { const { data, error } = await supabase.from('teacher_team_documents').select('title,kind,content,shared_by').eq('id', id).single(); if (error) throw error; await createNote(copyOfShared(data, nameOf(data.shared_by))); }, onSuccess: () => { onCopied(); toast.success('Copied to your documents. It is yours to change.'); }, onError: fail });
  const removeDoc = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from('teacher_team_documents').delete().eq('id', id); if (error) throw error; }, onSuccess: refresh, onError: fail });
  const removeMember = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from('teacher_team_members').delete().eq('team_id', team.id).eq('user_id', id); if (error) throw error; }, onSuccess: async (_, id) => { await refresh(); toast.success(id === user?.id ? 'You left the team' : 'Removed from the team'); }, onError: fail });
  const removeTeam = useMutation({ mutationFn: async () => { const { error } = await supabase.from('teacher_teams').delete().eq('id', team.id); if (error) throw error; }, onSuccess: async () => { await refresh(); toast.success('Team deleted'); }, onError: fail });
  const mine = teacherDocuments(notes);
  return <div className="border-t border-border p-4 space-y-4">
    <div className="flex flex-wrap items-center gap-2"><span className="text-sm text-muted-foreground">Invite code</span><span className="font-mono text-lg font-bold tracking-widest" aria-label={`Invite code for ${team.name}`}>{team.join_code}</span><Button variant="outline" size="sm" className="rounded-full gap-2" onClick={async () => { try { await navigator.clipboard.writeText(team.join_code); toast.success('Code copied'); } catch { toast.error('Copy the code by hand'); } }}><Copy className="h-4 w-4" />Copy</Button></div>
    <div className="space-y-2"><h4 className="text-xs font-semibold tracking-widest text-muted-foreground">MEMBERS</h4>{members.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ul className="flex flex-wrap gap-2">{members.data?.map(m => <li key={m.user_id} className="flex items-center gap-1 rounded-full border border-border bg-muted/40 pl-3 pr-1 py-1 text-sm">{m.display_name}{m.user_id === team.owner_id && <span className="text-muted-foreground"> · started it</span>}{owner && m.user_id !== user?.id ? <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" aria-label={`Remove ${m.display_name}`} onClick={() => removeMember.mutate(m.user_id)}><UserMinus className="h-4 w-4" /></Button> : <span className="w-2" />}</li>)}</ul>}</div>
    <div className="space-y-2"><h4 className="text-xs font-semibold tracking-widest text-muted-foreground">SHARED DOCUMENTS</h4>
      {docs.isError && <p className="text-sm text-destructive">Could not load the shared documents.</p>}
      {docs.data && !docs.data.length && <p className="text-sm text-muted-foreground">Nothing shared yet. Share one of your documents below.</p>}
      <ul className="space-y-2">{docs.data?.map(d => <li key={d.id} className="rounded-2xl border border-border p-3 flex flex-wrap items-center gap-2"><span className="flex-1 min-w-[10rem]"><span className="block font-semibold break-words">{d.title}</span><span className="block text-sm text-muted-foreground">{kindNames[d.kind] || 'Document'} · {nameOf(d.shared_by)} · {day(d.created_at)}</span></span><Button size="sm" variant="outline" className="rounded-full gap-2" disabled={copy.isPending} onClick={() => copy.mutate(d.id)}><FilePlus2 className="h-4 w-4" />Copy to my documents</Button>{(owner || d.shared_by === user?.id) && <Button size="icon" variant="ghost" className="rounded-full" aria-label={`Remove ${d.title} from the team`} onClick={() => removeDoc.mutate(d.id)}><Trash2 className="h-4 w-4" /></Button>}</li>)}</ul>
    </div>
    <div className="flex flex-wrap gap-2">{mine.length ? <><Select value={noteId} onValueChange={setNoteId}><SelectTrigger aria-label={`Document to share with ${team.name}`} className="flex-1 min-w-[12rem] rounded-full"><SelectValue placeholder="Choose one of your documents" /></SelectTrigger><SelectContent>{mine.map(n => <SelectItem key={n.id} value={n.id}>{n.title || 'Untitled'}</SelectItem>)}</SelectContent></Select><Button className="rounded-full gap-2 bg-brand-gradient" disabled={!noteId || share.isPending} onClick={() => share.mutate()}>{share.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}Share</Button></> : <p className="text-sm text-muted-foreground">Make a lesson plan, scheme or assessment first, then share it here.</p>}</div>
    <p className="text-xs text-muted-foreground">Colleagues get the document as it is now. Later changes you make stay with you.</p>
    {owner ? <Button variant="ghost" size="sm" className="gap-2 text-destructive" disabled={removeTeam.isPending} onClick={() => { if (window.confirm(`Delete ${team.name}? Its shared documents are removed for everyone. Copies colleagues already took stay with them.`)) removeTeam.mutate(); }}><Trash2 className="h-4 w-4" />Delete team</Button> : <Button variant="ghost" size="sm" className="gap-2" disabled={removeMember.isPending} onClick={() => removeMember.mutate(user!.id)}><LogOut className="h-4 w-4" />Leave team</Button>}
  </div>;
}

/** Teacher Teams: invite colleagues with a code and share documents they can copy. */
export default function TeacherTeams({ notes, onCopied }: { notes: WorkspaceNote[]; onCopied: () => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState(''), [code, setCode] = useState(''), [openId, setOpenId] = useState<string | null>(null);
  const teams = useQuery({ queryKey: ['teacher-teams', user?.id], enabled: !!user, queryFn: async () => { const { data, error } = await supabase.from('teacher_teams').select('id,name,owner_id,join_code,created_at').order('created_at').order('id').limit(100); if (error) throw error; return data; } });
  const done = async (id: string, text: string) => { await qc.invalidateQueries({ queryKey: ['teacher-teams'] }); setOpenId(id); toast.success(text); };
  const create = useMutation({ mutationFn: async () => { const { data, error } = await supabase.rpc('create_teacher_team', { _name: name }); if (error) throw error; return data as string; }, onSuccess: async id => { setName(''); await done(id, 'Team started. Share the code with colleagues.'); }, onError: e => toast.error(teamError(e)) });
  const join = useMutation({ mutationFn: async () => { const { data, error } = await supabase.rpc('join_teacher_team', { _code: code }); if (error) throw error; return data as string; }, onSuccess: async id => { setCode(''); await done(id, 'You joined the team'); }, onError: e => toast.error(teamError(e)) });
  return <section aria-label="Teams" className="space-y-3">
    <div><h2 className="text-2xl font-bold">Teams</h2><p className="text-sm text-muted-foreground">Invite colleagues with a code and share documents they can copy and make their own.</p></div>
    {teams.isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
    {teams.isError && <p className="text-sm text-destructive">Could not load your teams. <Button variant="link" className="p-0 h-auto" onClick={() => teams.refetch()}>Try again</Button></p>}
    {teams.data?.map(team => { const isOpen = openId === team.id; return <div key={team.id} className="home-card overflow-hidden">
      <Button variant="ghost" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : team.id)} className="h-auto w-full justify-start gap-4 px-4 py-3 rounded-none"><span className="home-icon tone-violet h-10 w-10"><Users className="h-5 w-5" /></span><span className="flex-1 text-left text-lg font-bold break-words whitespace-normal">{team.name}</span>{isOpen ? <ChevronUp className="h-5 w-5 text-primary" /> : <ChevronDown className="h-5 w-5 text-primary" />}</Button>
      {isOpen && <TeamPanel team={team} notes={notes} onCopied={onCopied} />}
    </div>; })}
    {teams.data && !teams.data.length && <p className="text-sm text-muted-foreground">You are not in a team yet. Start one, or join with a colleague’s code.</p>}
    <div className="home-card p-4 grid gap-3 sm:grid-cols-2">
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (name.trim().length >= 2) create.mutate(); }}><Input aria-label="New team name" placeholder="e.g. Science department" maxLength={80} value={name} onChange={e => setName(e.target.value)} className="rounded-full" /><Button type="submit" className="rounded-full shrink-0" disabled={name.trim().length < 2 || create.isPending}>Start team</Button></form>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (code.length === 6) join.mutate(); }}><Input aria-label="Team invite code" placeholder="Invite code" value={code} onChange={e => setCode(normaliseTeamCode(e.target.value))} className="rounded-full uppercase font-mono" /><Button type="submit" variant="outline" className="rounded-full shrink-0" disabled={code.length !== 6 || join.isPending}>Join</Button></form>
    </div>
  </section>;
}
