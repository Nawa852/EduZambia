import { Document, Packer, Paragraph, TextRun, Table, TableCell, TableRow, WidthType, HeadingLevel, ImageRun, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';
import { notePictures } from './documentFormats';
import { pictureLinks } from './noteImages';

function runs(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map(part => new TextRun({text:part.replace(/^\*\*|\*\*$/g,''),bold:part.startsWith('**')}));
}
/** Preserve editable table cells instead of exporting raw Markdown pipes. */
export async function exportTeacherWord(title: string, markdown: string) {
  const links = await pictureLinks(notePictures(markdown).files);
  const children: (Paragraph | Table)[] = [];
  const lines = markdown.split('\n');
  for (let i=0;i<lines.length;i++) {
    const line=lines[i];
    const picture=line.trim().match(/^!\[([^\]]*)\]\(img:([\w.-]+)\)$/);
    if(picture){
      const url=links[picture[2]];if(!url)throw new Error('A picture could not be opened.');
      const response=await fetch(url);if(!response.ok)throw new Error('A picture could not be opened.');
      const blob=await response.blob();const bitmap=await createImageBitmap(blob);const width=Math.min(bitmap.width,460);const height=width*bitmap.height/bitmap.width;
      children.push(new Paragraph({alignment:AlignmentType.CENTER,children:[new ImageRun({type:'jpg',data:new Uint8Array(await blob.arrayBuffer()),transformation:{width,height}})]}));
      if(picture[1])children.push(new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:picture[1],italics:true})]}));
      bitmap.close();continue;
    }
    if (line.trim().startsWith('|')) {
      const rows: string[][]=[];
      while (i<lines.length && lines[i].trim().startsWith('|')) {
        const cells=lines[i].trim().replace(/^\||\|$/g,'').split('|').map(cell=>cell.trim());
        if (!cells.every(cell=>/^:?-+:?$/.test(cell)) && cells.some(Boolean)) rows.push(cells);
        i++;
      }
      i--;
      const width=Math.max(...rows.map(row=>row.length),1);
      const columnWidths=width===4?[1805,2708,2708,1805]:Array.from({length:width},(_,index)=>Math.floor(9026/width)+(index===width-1?9026%width:0));
      children.push(new Table({width:{size:9026,type:WidthType.DXA},columnWidths,rows:rows.map((row,index)=>new TableRow({tableHeader:index===0,children:Array.from({length:width},(_,column)=>new TableCell({width:{size:columnWidths[column],type:WidthType.DXA},margins:{top:80,bottom:80,left:120,right:120},children:[new Paragraph({children:runs(row[column] || '')})]}))}))}));
    } else {
      const heading=line.match(/^(#{1,3})\s+(.*)/);
      const sectionLabel=/^\*\*[^*]+\*\*:?$/.test(line.trim());
      children.push(new Paragraph({children:runs(heading?heading[2]:line),keepNext:!!heading||sectionLabel,spacing:{after:80},heading:heading ? [HeadingLevel.HEADING_1,HeadingLevel.HEADING_2,HeadingLevel.HEADING_3][heading[1].length-1] : undefined}));
    }
  }
  const blob=await Packer.toBlob(new Document({styles:{default:{document:{run:{font:"Arial",size:22}}},paragraphStyles:[{id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:'Arial',size:30,bold:true,color:'000000'},paragraph:{spacing:{before:180,after:160},outlineLevel:0}},{id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:'Arial',size:26,bold:true,color:'000000'},paragraph:{spacing:{before:160,after:120},outlineLevel:1}},{id:'Heading3',name:'Heading 3',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:'Arial',size:24,bold:true,color:'000000'},paragraph:{spacing:{before:120,after:100},outlineLevel:2}}]},sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1440,right:1440,bottom:1440,left:1440}}},children}]}));
  saveAs(blob,`${title.replace(/[<>:"/\\|?*]/g,'-')}.docx`);
}