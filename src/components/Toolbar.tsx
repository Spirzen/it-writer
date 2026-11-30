import { SNIPPETS, type SnippetId } from '../ecosystem/snippets';

type Props = {
  onInsert: (text: string) => void;
  onNewTemplate: () => void;
  onOpenFile: () => void;
  onExportMd: () => void;
  onExportHtml: () => void;
  onPrint: () => void;
  onClearDraft: () => void;
  dirty: boolean;
  canExport: boolean;
};

export function Toolbar({
  onInsert,
  onNewTemplate,
  onOpenFile,
  onExportMd,
  onExportHtml,
  onPrint,
  onClearDraft,
  dirty,
  canExport,
}: Props) {
  return (
    <header className="toolbar">
      <div className="toolbar-brand">
        <span className="toolbar-logo">
          <img src="/img/docusaurus.png" alt="" width={28} height={28} decoding="async" />
          IT Writer
        </span>
        <span className="toolbar-sub">writer.spirzen.ru</span>
        <a className="toolbar-universe" href="https://it-un.ru">Вселенная ИТ</a>
        {dirty && <span className="toolbar-dirty">черновик</span>}
      </div>

      <div className="toolbar-actions">
        <button type="button" className="btn secondary" onClick={onNewTemplate}>
          Новый шаблон
        </button>
        <button type="button" className="btn secondary" onClick={onOpenFile}>
          Открыть .md
        </button>

        <label className="insert-select">
          <span className="visually-hidden">Вставить фрагмент</span>
          <select
            defaultValue=""
            onChange={(e) => {
              const id = e.target.value as SnippetId | '';
              if (id) {
                onInsert(SNIPPETS[id].text);
                e.target.value = '';
              }
            }}
          >
            <option value="">Вставить…</option>
            {(Object.entries(SNIPPETS) as [SnippetId, (typeof SNIPPETS)[SnippetId]][]).map(
              ([id, s]) => (
                <option key={id} value={id}>
                  {s.label}
                </option>
              ),
            )}
          </select>
        </label>

        <button type="button" className="btn" disabled={!canExport} onClick={onExportMd}>
          Экспорт .md
        </button>
        <button type="button" className="btn secondary" onClick={onExportHtml}>
          Экспорт HTML
        </button>
        <button type="button" className="btn secondary" onClick={onPrint}>
          PDF (печать)
        </button>
        <button type="button" className="btn ghost" onClick={onClearDraft}>
          Сбросить черновик
        </button>
      </div>
    </header>
  );
}
