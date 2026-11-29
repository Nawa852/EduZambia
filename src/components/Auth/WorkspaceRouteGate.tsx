import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { workspaceRedirect } from '@/lib/workspaceNavigation';

export default function WorkspaceRouteGate({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useProfile();
  const { pathname } = useLocation();
  if (loading && !profile) return <div role="status" aria-label="Loading workspace" className="min-h-dvh flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  const target = workspaceRedirect(profile?.role ?? 'student', pathname);
  return target ? <Navigate to={target} replace /> : <>{children}</>;
}