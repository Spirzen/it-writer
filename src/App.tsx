import { useCallback, useMemo, useRef } from 'react';
import { MarkdownEditor } from './editor/MarkdownEditor';
import { MetadataPanel } from './components/MetadataPanel';
import { LintPanel } from './components/LintPanel';
import { Toolbar } from './components/Toolbar';
import { MarkdownPreview } from './preview/MarkdownPreview';
import { extractBody, useWriterDocument } from './hooks/useWriterDocument';
import { lintDocument, lintSummary } from './lint/lintArticle';
import { insertIntoBody, parseMarkdownFile } from './metadata/document';
import { exportHtmlPreview, exportMarkdownFile, printPdf } from './export/exportDocument';
import {
  applyMetaBlocksToBody,
  syncTitleInBody,
} from './metadata/templates';
import { marked } from 'marked';
import type { PortalId } from './ecosystem/constants';
import './App.css';

export default function App() {
  const { doc, dirty, setSource, patchMetadata, updateBody, replaceDocument, resetTemplate, clearDraft } =
    useWriterDocument();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewBody = useMemo(() => extractBody(doc.source), [doc.source]);
  const issues = useMemo(() => lintDocument(doc), [doc]);
  const { errors } = lintSummary(issues);
  const canExport = errors === 0;

  const handleInsert = useCallback(
    (text: string) => {
      setSource(insertIntoBody(doc.source, text));
    },
    [doc.source, setSource],
  );

  const handleNewTemplate = useCallback(() => {
    if (
      dirty &&
      !window.confirm('Создать новый документ? Несохранённый черновик будет заменён.')
    ) {
      return;
    }
    resetTemplate(doc.metadata.portal);
  }, [dirty, doc.metadata.portal, resetTemplate]);

  const handleOpenFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = String(reader.result ?? '');
          const parsed = parseMarkdownFile(text);
          replaceDocument(parsed);
        } catch {
          window.alert('Не удалось разобрать файл Markdown.');
        }
      };
      reader.readAsText(file, 'utf-8');
      event.target.value = '';
    },
    [replaceDocument],
  );

  const handleExportMd = useCallback(() => {
    if (!canExport) {
      window.alert('Исправьте ошибки линтера перед экспортом.');
      return;
    }
    exportMarkdownFile(doc);
  }, [canExport, doc]);

  const handleExportHtml = useCallback(() => {
    const html = marked.parse(previewBody) as string;
    exportHtmlPreview(doc, html);
  }, [doc, previewBody]);

  const handlePortalChange = useCallback(
    (portal: PortalId) => {
      if (
        dirty &&
        !window.confirm('Сменить портал и пересоздать шаблон? Текущий текст будет заменён.')
      ) {
        return;
      }
      resetTemplate(portal);
    },
    [dirty, resetTemplate],
  );

  return (
    <div className="app">
      <Toolbar
        dirty={dirty}
        canExport={canExport}
        onInsert={handleInsert}
        onNewTemplate={handleNewTemplate}
        onOpenFile={handleOpenFile}
        onExportMd={handleExportMd}
        onExportHtml={handleExportHtml}
        onPrint={printPdf}
        onClearDraft={() => {
          if (window.confirm('Удалить локальный черновик и начать заново?')) {
            clearDraft();
          }
        }}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.mdx,text/markdown"
        hidden
        onChange={handleFileChange}
      />

      <div className="workspace">
        <MetadataPanel
          metadata={doc.metadata}
          onChange={(patch) => {
            if (patch.portal !== undefined && patch.portal !== doc.metadata.portal) {
              handlePortalChange(patch.portal);
              return;
            }
            patchMetadata(patch);
          }}
          onApplyMetaBlocks={() =>
            updateBody((body) => applyMetaBlocksToBody(body, doc.metadata))
          }
          onSyncTitle={() => updateBody((body) => syncTitleInBody(body, doc.metadata.title))}
        />

        <section className="editor-pane">
          <div className="pane-header">Markdown / MDX · с frontmatter</div>
          <MarkdownEditor value={doc.source} onChange={setSource} />
        </section>

        <section className="preview-pane">
          <div className="pane-header">Предпросмотр (без frontmatter)</div>
          <div className="preview-scroll">
            <MarkdownPreview body={previewBody} title={doc.metadata.title} />
          </div>
        </section>
      </div>

      <LintPanel issues={issues} />
    </div>
  );
}
