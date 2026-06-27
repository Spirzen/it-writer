import { buildTagsArray } from './templates';
import { parseFrontmatter, splitFrontmatter } from './frontmatter';
import type { ArticleMetadata, WriterDocument } from './types';

function escapeYaml(value: string): string {
  if (/[:#\[\]{}&*!|>'"%@`]/.test(value) || value.includes('\n')) {
    return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return value;
}

function buildFrontmatterYaml(meta: ArticleMetadata): string {
  const lines: string[] = [
    `tags: [${buildTagsArray(meta).join(', ')}]`,
    `title: ${escapeYaml(meta.title)}`,
    `description: ${escapeYaml(meta.description)}`,
  ];

  if (meta.related.length > 0) {
    lines.push('related:');
    for (const link of meta.related) {
      lines.push(`  - title: ${escapeYaml(link.title)}`);
      lines.push(`    doc: ${escapeYaml(link.doc)}`);
    }
  }

  return lines.join('\n');
}

export function serializeArticle(metadata: ArticleMetadata, body: string): string {
  const fm = buildFrontmatterYaml(metadata);
  const normalizedBody = body.replace(/^\s+/, '');
  return `---\n${fm}\n---\n\n${normalizedBody}`;
}

export function serializeDocument(doc: WriterDocument): string {
  return serializeArticle(doc.metadata, extractBody(doc.source));
}

export function extractBody(raw: string): string {
  return splitFrontmatter(raw).body;
}

export function parseMarkdownFile(raw: string): WriterDocument {
  const { data, body } = parseFrontmatter(raw);
  const tags = data.tags ?? [];

  const roles = tags.filter((t) =>
    ['all', 'analytic', 'engineer', 'developer', 'architector', 'tester', 'manager', 'reference', 'human'].includes(t),
  ) as ArticleMetadata['roles'];

  const obligation = tags.includes('notrequired') ? 'notrequired' : 'required';
  const level = tags.includes('advanced') ? 'advanced' : 'beginner';
  const status = tags.includes('inprogress') ? ('inprogress' as const) : undefined;

  const related = data.related ?? [];
  const includePlayImport = /^import ExternalPlayEmbed/m.test(body);

  const metadata: ArticleMetadata = {
    portal: 'encyclopedia',
    title: data.title ?? 'Без названия',
    description: data.description ?? '',
    roles: roles.length > 0 ? roles : ['developer'],
    obligation,
    level,
    status,
    related,
    exportPath: 'docs/encyclopedia/imported-article.md',
    includePlayImport,
  };

  return {
    metadata,
    source: raw,
    updatedAt: new Date().toISOString(),
  };
}

export function mergeMetadataIntoSource(
  source: string,
  metadata: ArticleMetadata,
  bodyOverride?: string,
): string {
  const body = bodyOverride ?? extractBody(source);
  return serializeArticle(metadata, body);
}

export function defaultExportFilename(meta: ArticleMetadata): string {
  const base = meta.exportPath.split(/[/\\]/).pop() ?? 'article.md';
  return base.replace(/\.mdx?$/, '') + '.md';
}

export function insertIntoBody(source: string, text: string): string {
  const doc = parseMarkdownFile(source);
  const body = extractBody(source);
  const nextBody = body + (body.endsWith('\n') ? '' : '\n') + text;
  return serializeArticle(doc.metadata, nextBody);
}

export function updateBodyInSource(source: string, transform: (body: string) => string): string {
  const doc = parseMarkdownFile(source);
  return serializeArticle(doc.metadata, transform(extractBody(source)));
}
