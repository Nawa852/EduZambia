/** Prints a complete HTML document once its fonts and pictures have loaded, so nothing shifts on paper. */
export async function printHtml(html: string) {
  const frame = document.createElement('iframe');
  frame.setAttribute('title', 'Document print');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(frame);
  const loaded = new Promise<void>(resolve => frame.addEventListener('load', () => resolve(), { once: true }));
  frame.srcdoc = html;
  await loaded;
  const win = frame.contentWindow; const doc = frame.contentDocument;
  if (!win || !doc) { frame.remove(); return; }
  const pictures = Array.from(doc.images).filter(image => !image.complete).map(image => new Promise<void>(resolve => { image.onload = () => resolve(); image.onerror = () => resolve(); }));
  const wait = Promise.all([doc.fonts?.ready, ...pictures]);
  await wait;
  if(Array.from(doc.images).some(image=>!image.naturalWidth)){frame.remove();throw new Error('A picture could not be loaded. Reopen the document before printing.');}
  win.addEventListener('afterprint', () => frame.remove(), { once: true });
  win.focus();
  win.print();
}
