import { supabase } from '@/integrations/supabase/client';
export const securedBuckets = ['uploads', 'shared-library', 'silozi-books'];
export async function sharedFileUrl(bucket: string, path: string): Promise<string> {
  if (!securedBuckets.includes(bucket)) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 900);
    if (error || !data) throw new Error('Could not open this file.');
    return data.signedUrl;
  }
  const { data, error } = await supabase.functions.invoke('shared-file-access', { body: { action: 'open', bucket, path } });
  if (error || !data?.url) throw new Error('Could not open this file. Check that it is shared with you.');
  return data.url;
}
export async function listAudiobookFiles() {
  const { data, error } = await supabase.functions.invoke('shared-file-access', { body: { action: 'books' } });
  if (error || !Array.isArray(data?.files)) throw new Error('Could not load the audiobooks.');
  return data.files as { name: string; id: string; metadata: { size?: number } }[];
}
