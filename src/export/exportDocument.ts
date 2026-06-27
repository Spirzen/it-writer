import { saveAs } from 'file-saver';
import { defaultExportFilename, serializeDocument } from '../metadata/document';
import type { WriterDocument } from '../metadata/types';

export function exportMarkdownFile(doc: WriterDocument): void {
  const content = serializeDocument(doc);
  const filename = defaultExportFilename(doc.metadata);
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  saveAs(blob, filename);
}

export function exportHtmlPreview(doc: WriterDocument, html: string): void {
  const title = doc.metadata.title;
  const page = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; }
    pre { background: #f5f5f5; padding: 1rem; overflow-x: auto; }
    code { background: #f0f0f0; padding: 0.1em 0.35em; border-radius: 4px; }
    .callout { border-left: 4px solid #1565c0; padding: 0.75rem 1rem; background: #e3f2fd; margin: 1rem 0; }
    .tag, .complexity-badge { display: inline-block; padding: 0.15rem 0.5rem; margin: 0.15rem; border-radius: 4px; font-size: 0.75rem; background: #eee; }
  </style>
</head>
<body>
${html}
</body>
</html>`;
  const filename = defaultExportFilename(doc.metadata).replace(/\.md$/, '.html');
  saveAs(new Blob([page], { type: 'text/html;charset=utf-8' }), filename);
}

export function printPdf(): void {
  window.print();
}
