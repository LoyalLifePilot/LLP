import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';

type Block = { kind: 'h1' | 'h2' | 'h3' | 'bullet' | 'p'; text: string };

/** Turns the CV/LinkedIn Markdown into simple blocks (headings, bullets, paragraphs). */
export function toBlocks(markdown: string): Block[] {
  const out: Block[] = [];
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (!line || /^-{3,}$/.test(line)) continue;
    if (line.startsWith('### ')) out.push({ kind: 'h3', text: line.slice(4) });
    else if (line.startsWith('## ')) out.push({ kind: 'h2', text: line.slice(3) });
    else if (line.startsWith('# ')) out.push({ kind: 'h1', text: line.slice(2) });
    else if (/^[-*]\s+/.test(line)) out.push({ kind: 'bullet', text: line.replace(/^[-*]\s+/, '') });
    else if (/^\d+\.\s+/.test(line)) out.push({ kind: 'bullet', text: line.replace(/^\d+\.\s+/, '') });
    else out.push({ kind: 'p', text: line });
  }
  return out;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const boldHtml = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

function toHtml(title: string, blocks: Block[]): string {
  const body: string[] = [];
  let inList = false;
  for (const b of blocks) {
    if (b.kind === 'bullet') {
      if (!inList) { body.push('<ul>'); inList = true; }
      body.push(`<li>${boldHtml(b.text)}</li>`);
      continue;
    }
    if (inList) { body.push('</ul>'); inList = false; }
    const tag = b.kind === 'p' ? 'p' : b.kind;
    body.push(`<${tag}>${boldHtml(b.text)}</${tag}>`);
  }
  if (inList) body.push('</ul>');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
  body { font-family: Helvetica, Arial, sans-serif; color: #15171C; margin: 36px; font-size: 11pt; line-height: 1.45; }
  h1 { color: #1E4D40; font-size: 22pt; margin: 0 0 4px; }
  h2 { color: #1E4D40; font-size: 13pt; border-bottom: 1px solid #E4E0D6; padding-bottom: 3px; margin: 18px 0 6px; }
  h3 { font-size: 11.5pt; margin: 10px 0 2px; }
  p { margin: 3px 0; } ul { margin: 4px 0 6px 18px; padding: 0; } li { margin: 2px 0; }
</style></head><body>${body.join('\n')}</body></html>`;
}

/** Saves the document as a PDF (phone: share sheet; web: print dialog, choose "Save as PDF"). */
export async function exportPdf(title: string, markdown: string): Promise<void> {
  const html = toHtml(title, toBlocks(markdown));
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
}

/** Builds a real Word (.docx) file. */
export async function exportWord(title: string, markdown: string): Promise<void> {
  const children = toBlocks(markdown).map((b) => {
    const runs = b.text.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((part) =>
      part.startsWith('**') && part.endsWith('**')
        ? new TextRun({ text: part.slice(2, -2), bold: true })
        : new TextRun({ text: part })
    );
    if (b.kind === 'h1') return new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs });
    if (b.kind === 'h2') return new Paragraph({ heading: HeadingLevel.HEADING_2, children: runs });
    if (b.kind === 'h3') return new Paragraph({ heading: HeadingLevel.HEADING_3, children: runs });
    if (b.kind === 'bullet') return new Paragraph({ bullet: { level: 0 }, children: runs });
    return new Paragraph({ children: runs, spacing: { after: 80 } });
  });
  const doc = new Document({ creator: 'LLP', title, sections: [{ children }] });
  const base64 = await Packer.toBase64String(doc);
  const fileName = `${title.replace(/[^a-z0-9]+/gi, '_') || 'CV'}.docx`;
  const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  if (Platform.OS === 'web') {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  const uri = `${FileSystem.cacheDirectory}${fileName}`;
  await FileSystem.writeAsStringAsync(uri, base64, { encoding: FileSystem.EncodingType.Base64 });
  await Sharing.shareAsync(uri, { mimeType: mime, UTI: 'org.openxmlformats.wordprocessingml.document', dialogTitle: title });
}
