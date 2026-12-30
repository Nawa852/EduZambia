import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { noteSections, notePictures, notesHtml, type NotesMeta } from '@/lib/documentFormats';
import { pictureLinks } from '@/lib/noteImages';

async function flowDiagrams(markdown: string) {
  const blocks = [...markdown.matchAll(/```mermaid\s*\n([\s\S]*?)```/g)];
  const drawings: string[] = [];
  if (!blocks.length) return { markdown, drawings };
  const mermaid = (await import('mermaid')).default;
  mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict', fontFamily: 'Arial, sans-serif' });
  let result = markdown;
  for (const block of blocks) {
    try {
      const { svg } = await mermaid.render(`note-flow-${crypto.randomUUID().slice(0, 8)}`, block[1].trim());
      drawings.push(svg);
      result = result.replace(block[0], `![](flow:${drawings.length - 1})`);
    } catch {
      result = result.replace(block[0], '');
      document.querySelectorAll('[id^="dnote-flow-"],[id^="note-flow-"]').forEach(node => node.remove());
    }
  }
  return { markdown: result, drawings };
}

/** Turns saved notes into the printed lesson-notes sheet, with pictures and flow diagrams in place. */
export async function buildNotesHtml(title: string, body: string, meta: NotesMeta) {
  const flows = await flowDiagrams(body);
  const links = await pictureLinks(notePictures(flows.markdown).files).catch(() => ({} as Record<string, string>));
  const sections = noteSections(flows.markdown).map(section => ({
    title: section.title, kind: section.kind,
    html: renderToStaticMarkup(<ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}
      urlTransform={url => /^(img|flow|draw):/.test(url) ? url : defaultUrlTransform(url)}
      components={{
        img: ({ src, alt }) => {
          const value = String(src ?? '');
          if (value.startsWith('flow:')) return <span className="fig" dangerouslySetInnerHTML={{ __html: flows.drawings[Number(value.slice(5))] ?? '' }} />;
          if (value.startsWith('img:')) return links[value.slice(4)] ? <span className="fig"><img src={links[value.slice(4)]} alt={alt ?? ''} />{alt ? <span className="cap">{alt}</span> : null}</span> : null;
          return null;
        },
      }}>{section.markdown}</ReactMarkdown>),
  }));
  return notesHtml(title, meta, sections);
}
