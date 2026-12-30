export const paperSession = (title: string) => (/\bGCE\b/i.test(title) ? ' (GCE)' : '');
export function drivePreviewUrl(url: string | null) {
  const id = url?.match(/[?&]id=([\w-]+)/)?.[1] ?? url?.match(/\/d\/([\w-]+)/)?.[1];
  return id ? `https://drive.google.com/file/d/${id}/preview` : null;
}
export const exploreSubjects = ['All', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'English', 'Geography', 'History', 'Civic Education', 'Commerce', 'Computer Studies'];
export const exploreQuery = (subject: string, search: string) => search.trim() || (subject === 'All' ? 'secondary school exam revision' : `${subject} revision`);
