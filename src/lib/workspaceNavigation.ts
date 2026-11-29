const corePaths = ['/dashboard', '/teacher', '/resources', '/community', '/profile'];

/** Restrict retired screens, not the data or embedded document creators. */
export function workspaceRedirect(role: string, pathname: string): string | null {
  if (!['student', 'teacher'].includes(role)) return null;
  if (corePaths.includes(pathname)) return null;
  const aliases: Record<string, string> = {
    '/study': '/resources', '/repository': '/resources', '/library': '/resources',
    '/resource-library': '/resources', '/my-materials': '/resources',
    '/lesson-planner': '/dashboard?create=lesson-plan',
    '/teacher-lesson-plan': '/dashboard?create=lesson-plan',
    '/scheme-of-work': '/dashboard?create=scheme',
    '/teacher-test-generator': '/dashboard?create=assessment',
    '/teacher/gradebook': '/dashboard?create=results',
    '/gradebook': '/dashboard?create=results',
    '/student-notes': '/dashboard?create=notes',
  };
  const target = aliases[pathname];
  if (target && !(role === 'student' && /lesson-plan|scheme|results/.test(target))) return target;
  return '/dashboard';
}