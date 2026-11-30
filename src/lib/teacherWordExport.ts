import { Document, Packer, Paragraph, TextRun, Table, TableCell, TableRow, WidthType, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';

function runs(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map(part => new TextRun({text:part.replace(/^\*\*|\*\*$/g,''),bold:part.startsWith('**')}));
}
/** Preserve editable table cells instead of exporting raw Markdown pipes. */
export async function exportTeacherWord(title: string, markdown: string) {
  const children: (Paragraph | Table)[] = [];
  const lines = markdown.split('\n');
  for (let i=0;i<lines.length;i++) {
    const line=lines[i];
    if (line.trim().startsWith('|')) {
      const rows: string[][]=[];
      while (i<lines.length && lines[i].trim().startsWith('|')) {
        const cells=lines[i].trim().replace(/^\||\|$/g,'').split('|').map(cell=>cell.trim());
        if (!cells.every(cell=>/^:?-+:?$/.test(cell))) rows.push(cells);
        i++;
      }
      i--;
      const width=Math.max(...rows.map(row=>row.length),1);
      children.push(new Table({width:{size:100,type:WidthType.PERCENTAGE},rows:rows.map((row,index)=>new TableRow({tableHeader:index===0,children:Array.from({length:width},(_,column)=>new TableCell({children:[new Paragraph({children:runs(row[column] || '')})]}))}))}));
    } else {
      const heading=line.match(/^(#{1,3})\s+(.*)/);
      children.push(new Paragraph({children:runs(heading?heading[2]:line),heading:heading ? [HeadingLevel.HEADING_1,HeadingLevel.HEADING_2,HeadingLevel.HEADING_3][heading[1].length-1] : undefined}));
    }
  }
  const blob=await Packer.toBlob(new Document({sections:[{children}]}));
  saveAs(blob,`${title.replace(/[<>:"/\\|?*]/g,'-')}.docx`);
}