import { ownerSharedFile } from './rules.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';

const bodySchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('books') }).strict(),
  z.object({ action: z.literal('open'), bucket: z.enum(['uploads', 'shared-library', 'silozi-books']), path: z.string().min(1).max(1024).refine(p => !p.split('/').some(s => s === '..' || s === '.' || s === '') && !p.includes('\\'), 'Invalid file path') }).strict(),
]);
Deno.serve(async req => {
  const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ error: 'Use a reading request.' }, 405);
  const authorization = req.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return reply({ error: 'Sign in to read.' }, 401);
  const caller = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } });
  const { data: { user }, error: authError } = await caller.auth.getUser();
  if (authError || !user) return reply({ error: 'Sign in to read.' }, 401);
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) return reply({ error: 'Invalid reading request.' }, 400);
    const input = parsed.data;
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    if (input.action === 'books') {
      const { data, error } = await admin.storage.from('silozi-books').list('Audio-Books', { limit: 1000, sortBy: { column: 'name', order: 'asc' } });
      if (error) throw error;
      return reply({ files: data.filter(f => f.id && /\.(mp3|m4a|wav|ogg)$/i.test(f.name)).map(f => ({ name: f.name, id: f.id, metadata: { size: f.metadata?.size } })) });
    }
    // The fixed published audiobook folder is not an upload destination.
    // For user uploads, the caller's own row-level access AND a deliberate sharing flag are required.
    const book = input.bucket === 'silozi-books' && /^Audio-Books\/[^/]+\.(mp3|m4a|wav|ogg)$/i.test(input.path);
    const own = input.bucket !== 'silozi-books' && input.path.split('/')[0] === user.id;
    if (!book && !own) {
      // A fabricated resource row must never authorize another person's file.
      // Only the account named by the file folder can share that file.
      const folderOwner = input.path.split('/')[0];
      const { data, error } = await caller.from('resource_repository').select('id,user_id,is_public').eq('bucket', input.bucket).eq('storage_path', input.path).eq('user_id', folderOwner).limit(1).maybeSingle();
      if (error || !ownerSharedFile(input.path, data)) return reply({ error: 'This file is not shared with you.' }, 403);
    }
    const { data, error } = await admin.storage.from(input.bucket).createSignedUrl(input.path, 900);
    if (error || !data?.signedUrl) return reply({ error: 'Could not open this file.' }, 404);
    return reply({ url: data.signedUrl });
  } catch { return reply({ error: 'Could not read this request.' }, 400); }
});
