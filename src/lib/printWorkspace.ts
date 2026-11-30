/** Print a single reviewed document without navigation or modal chrome. */
export function printWorkspaceElement(element: HTMLElement | null, options: { landscape?: boolean } = {}) {
  if (!element) return;
  const frame = document.createElement('iframe');
  frame.setAttribute('title', 'Document print');
  frame.hidden = true;
  document.body.appendChild(frame);
  const printDocument = frame.contentDocument;
  const printWindow = frame.contentWindow;
  if (!printDocument || !printWindow) { frame.remove(); return; }
  const style = printDocument.createElement('style');
  style.textContent = `@page{size:A4 ${options.landscape ? 'landscape' : 'portrait'};margin:12mm}:root{--background:0 0% 100%;--foreground:0 0% 0%;--border:0 0% 80%;--primary:78 62% 36%;--primary-foreground:0 0% 100%;--card:0 0% 100%;--muted:55 12% 94%;--muted-foreground:150 6% 32%}body{font:12pt Georgia,serif;line-height:1.5;margin:0;color:hsl(var(--foreground));background:hsl(var(--background))}table{width:100%;border-collapse:collapse}th,td{border:1px solid hsl(var(--border));padding:6px;text-align:left}button{display:none}.min-w-\\[1200px\\]{min-width:1200px!important}`;
  printDocument.head.appendChild(style);
  const clone = element.cloneNode(true);
  if (clone instanceof HTMLElement) {
    clone.removeAttribute('hidden'); clone.style.display = 'block';
    const originals = element.querySelectorAll('input,textarea,select');
    clone.querySelectorAll('input,textarea,select').forEach((field, index) => {
      const original = originals[index];
      if (original instanceof HTMLInputElement || original instanceof HTMLTextAreaElement || original instanceof HTMLSelectElement) {
        const text = printDocument.createElement('span');
        text.textContent = original.value;
        text.style.whiteSpace = 'pre-wrap';
        field.replaceWith(text);
      }
    });
    clone.querySelectorAll('.print\\:hidden').forEach(node => node.remove());
  }
  printDocument.body.appendChild(clone);
  printWindow.addEventListener('afterprint', () => frame.remove(), { once: true });
  printWindow.focus();
  printWindow.print();
}