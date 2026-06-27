import { ECOSYSTEM_URLS } from '../ecosystem/constants';

export type SnippetId =
  | 'play-embed'
  | 'code-embed'
  | 'callout-info'
  | 'callout-tip'
  | 'callout-warning'
  | 'image-assets'
  | 'wiki-link'
  | 'related-block';

export const SNIPPETS: Record<SnippetId, { label: string; text: string }> = {
  'play-embed': {
    label: 'Play embed',
    text: '<ExternalPlayEmbed example="category/demo-id" title="Название демо" minHeight={480} />\n',
  },
  'code-embed': {
    label: 'Code embed',
    text: '<ExternalCodeEmbed example="category/example-id" title="Название примера" />\n',
  },
  'callout-info': {
    label: 'Callout — info',
    text: `<div class="callout callout--info">
  <div class="callout-title">На заметку</div>
  <div class="callout-body">
  Текст callout.
  </div>
</div>\n\n`,
  },
  'callout-tip': {
    label: 'Callout — tip',
    text: `<div class="callout callout--tip">
  <div class="callout-title">Совет</div>
  <div class="callout-body">
  Текст совета.
  </div>
</div>\n\n`,
  },
  'callout-warning': {
    label: 'Callout — warning',
    text: `<div class="callout callout--warning">
  <div class="callout-title">Внимание</div>
  <div class="callout-body">
  Текст предупреждения.
  </div>
</div>\n\n`,
  },
  'image-assets': {
    label: 'Картинка (assets)',
    text: `![Описание изображения](${ECOSYSTEM_URLS.assets}/encyclopedia/path/to/image.png)\n`,
  },
  'wiki-link': {
    label: 'Wiki-link',
    text: '[[термин]]',
  },
  'related-block': {
    label: 'Раздел «Связанные материалы»',
    text: `## Связанные материалы

- [Название статьи](/encyclopedia/path/to/article)

---
`,
  },
};

export function getSnippetText(id: SnippetId): string {
  return SNIPPETS[id].text;
}
