import WorkspaceHome from '@/components/Workspace/WorkspaceHome';
import { useProfile } from '@/hooks/useProfile';

export default function TeachHub() {
  const { profile } = useProfile();
  return <WorkspaceHome role={profile?.role || 'student'} userName={profile?.full_name || 'Teacher'} />;
}
