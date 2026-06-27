import { useMemo } from 'react';
import { marked } from 'marked';

type Props = {
  body: string;
  title: string;
};

marked.setOptions({
  gfm: true,
  breaks: false,
});

export function MarkdownPreview({ body, title }: Props) {
  const html = useMemo(() => {
    try {
      return marked.parse(body) as string;
    } catch {
      return '<p>Ошибка разбора Markdown.</p>';
    }
  }, [body]);

  return (
    <article className="markdown-preview theme-doc-markdown">
      <header className="preview-header">
        <h1 className="preview-doc-title">{title}</h1>
        <p className="preview-hint">Упрощённый предпросмотр. MDX-компоненты и embed отображаются как текст.</p>
      </header>
      <div className="preview-body" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
