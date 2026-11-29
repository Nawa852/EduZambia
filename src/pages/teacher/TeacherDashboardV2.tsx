import WorkspaceHome from '@/components/Workspace/WorkspaceHome';
import { useProfile } from '@/hooks/useProfile';

export default function TeacherDashboardV2() {
  const { profile } = useProfile();
  return <WorkspaceHome role="teacher" userName={profile?.full_name || 'Teacher'} />;
}
