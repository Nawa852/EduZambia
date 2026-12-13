export function shouldShare(kind: string, requested: boolean) {
  return requested && kind !== 'learner_note';
}

export async function documentHash(kind: string, text = '', file = '') {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([kind, text, file])));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}