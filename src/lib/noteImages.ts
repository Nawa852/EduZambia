import { supabase } from '@/integrations/supabase/client';
import { notePictures } from './documentFormats';

const BUCKET = 'study-resources';
const FOLDER = 'note-images';
export const MAX_AUTO_DRAWINGS = 2;

async function userId() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error('Please sign in again.');
  return data.user.id;
}

/** Shrinks a picture so notes stay quick to open and print, then keeps it in the teacher's private files. */
export async function savePicture(source: Blob): Promise<string> {
  const bitmap = await createImageBitmap(source);
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This picture could not be read.');
  context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  if (!blob) throw new Error('This picture could not be read.');
  const file = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(`${await userId()}/${FOLDER}/${file}`, blob, { contentType: 'image/jpeg' });
  if (error) throw new Error('The picture could not be saved.');
  return file;
}

/** Temporary reading links for the signed-in teacher's own note pictures. */
export async function pictureLinks(files: string[]): Promise<Record<string, string>> {
  if (!files.length) return {};
  const owner = await userId();
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(files.map(file => `${owner}/${FOLDER}/${file}`), 3600);
  const links: Record<string, string> = {};
  (data ?? []).forEach((entry, index) => { if (entry.signedUrl) links[files[index]] = entry.signedUrl; });
  return links;
}

/** Asks Synapse to draw one labelled line diagram; returns the saved file name. */
export async function drawDiagram(description: string, subject: string, grade: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('note-diagram', { body: { description, subject, grade } });
  if (error || !data?.file) throw new Error(data?.error || 'The diagram could not be drawn. Try again.');
  return data.file as string;
}

/** Draws the diagrams a draft asks for, up to the limit, and swaps each request for the saved picture. */
export async function fillDrawings(markdown: string, subject: string, grade: string, limit = MAX_AUTO_DRAWINGS) {
  let result = markdown; let drawn = 0; let failed = 0;
  for (const drawing of notePictures(markdown).drawings.slice(0, limit)) {
    try {
      const file = await drawDiagram(`${drawing.caption}. ${drawing.description}`, subject, grade);
      result = result.replace(drawing.raw, `![${drawing.caption || 'Diagram'}](img:${file})`); drawn += 1;
    } catch { failed += 1; }
  }
  return { markdown: result, drawn, failed };
}
