import {
  LEVEL_HTML,
  OBLIGATION_HTML,
  PORTAL_LABELS,
  ROLE_LABELS,
  STATUS_HTML,
  type PortalId,
  type RoleTag,
} from '../ecosystem/constants';
import { serializeArticle } from './document';
import type { ArticleMetadata } from './types';

function defaultRoles(): RoleTag[] {
  return ['developer', 'analytic'];
}

const PORTAL_DEFAULTS: Record<
  PortalId,
  Pick<ArticleMetadata, 'title' | 'description' | 'exportPath' | 'includePlayImport'>
> = {
  encyclopedia: {
    title: 'Новая статья',
    description: 'Краткое описание темы статьи для поиска на spirzen.ru и SEO.',
    exportPath: 'docs/encyclopedia/section/article.md',
    includePlayImport: true,
  },
  lab: {
    title: 'Новая лабораторная работа',
    description: 'Практический материал лаборатории «Вселенная IT» на lab.spirzen.ru.',
    exportPath: 'content/lab/section/article.md',
    includePlayImport: false,
  },
  tools: {
    title: 'Новый обзор инструмента',
    description: 'Обзор инструмента в разделе «Инструменты» на tools.spirzen.ru.',
    exportPath: 'content/tools/section/article.md',
    includePlayImport: false,
  },
  terms: {
    title: 'Новый термин',
    description: 'Определение термина в глоссарии «Вселенная IT» на terms.spirzen.ru.',
    exportPath: 'content/glossary/term.md',
    includePlayImport: false,
  },
};

export function createDefaultMetadata(portal: PortalId = 'encyclopedia'): ArticleMetadata {
  const defaults = PORTAL_DEFAULTS[portal];
  return {
    portal,
    title: defaults.title,
    description: defaults.description,
    roles: defaultRoles(),
    obligation: 'required',
    level: 'beginner',
    related: [],
    exportPath: defaults.exportPath,
    includePlayImport: defaults.includePlayImport,
  };
}

export function buildTagsArray(meta: ArticleMetadata): string[] {
  const tags: string[] = [...meta.roles, meta.obligation, meta.level];
  if (meta.status) tags.push(meta.status);
  return tags;
}

export function buildArticleTagsBlock(meta: ArticleMetadata): string {
  const lines = [OBLIGATION_HTML[meta.obligation], LEVEL_HTML[meta.level]];
  if (meta.status) lines.push(STATUS_HTML[meta.status]);
  return ['<div class="article-tags">', ...lines, '</div>'].join('\n');
}

export function buildAudienceBadges(meta: ArticleMetadata): string {
  return meta.roles
    .map((role) => `<span class="complexity-badge">${ROLE_LABELS[role]}</span>`)
    .join('\n');
}

export function buildMetaBlocks(meta: ArticleMetadata): string {
  return `${buildArticleTagsBlock(meta)}\n\n${buildAudienceBadges(meta)}`;
}

export function buildTemplateBody(meta: ArticleMetadata): string {
  const importLine = meta.includePlayImport
    ? "import ExternalPlayEmbed from '@site/src/components/ExternalPlayEmbed';\n\n"
    : '';

  return `${importLine}# ${meta.title}

${buildMetaBlocks(meta)}

---

## ${meta.title}

Краткое введение в тему статьи.

<div class="callout callout--info">
  <div class="callout-title">На заметку</div>
  <div class="callout-body">
  Добавьте контекст или предупреждение для читателя.
  </div>
</div>

Основной текст статьи.

---

`;
}

/** Полный шаблон файла с frontmatter для редактора. */
export function buildTemplateSource(portal: PortalId = 'encyclopedia'): string {
  const metadata = createDefaultMetadata(portal);
  return serializeArticle(metadata, buildTemplateBody(metadata));
}

export const TEMPLATE_OPTIONS: { id: PortalId; label: string }[] = (
  Object.entries(PORTAL_LABELS) as [PortalId, string][]
).map(([id, label]) => ({ id, label }));

export function applyMetaBlocksToBody(body: string, meta: ArticleMetadata): string {
  const blocks = buildMetaBlocks(meta);
  const tagsRe = /<div class="article-tags">[\s\S]*?<\/div>/;
  const badgesRe = /(<span class="complexity-badge">[\s\S]*?<\/span>\s*)+/;

  let next = body;
  if (tagsRe.test(next)) {
    next = next.replace(tagsRe, buildArticleTagsBlock(meta));
  }
  if (badgesRe.test(next)) {
    next = next.replace(badgesRe, `${buildAudienceBadges(meta)}\n`);
  }
  if (!tagsRe.test(body) && !badgesRe.test(body)) {
    const h1Match = next.match(/^#\s+.+/m);
    if (h1Match && h1Match.index !== undefined) {
      const insertAt = h1Match.index + h1Match[0].length;
      next = `${next.slice(0, insertAt)}\n\n${blocks}\n${next.slice(insertAt)}`;
    } else {
      next = `${blocks}\n\n${next}`;
    }
  }
  return next;
}

export function syncTitleInBody(body: string, title: string): string {
  return body.replace(/^#\s+.+/m, `# ${title}`);
}
