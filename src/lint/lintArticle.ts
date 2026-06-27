import { extractBody } from '../metadata/document';
import type { LintIssue, WriterDocument } from '../metadata/types';

function bodyLines(body: string): string[] {
  return body.split(/\r?\n/);
}

function firstHeadingLine(body: string, level: 1 | 2): number {
  const re = level === 1 ? /^#\s+[^#]/ : /^##\s+[^#]/;
  let inFence = false;
  const lines = bodyLines(body);
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && re.test(lines[i])) return i;
  }
  return -1;
}

export function lintDocument(doc: WriterDocument): LintIssue[] {
  const issues: LintIssue[] = [];
  const { metadata, source } = doc;
  const body = extractBody(source);

  if (!source.trimStart().startsWith('---')) {
    issues.push({
      id: 'no-frontmatter',
      severity: 'error',
      message: 'Нет YAML frontmatter (блок --- в начале файла).',
    });
  }

  if (!metadata.title.trim()) {
    issues.push({ id: 'title-empty', severity: 'error', message: 'Заголовок (title) не заполнен.' });
  }

  if (!metadata.description.trim()) {
    issues.push({
      id: 'description-empty',
      severity: 'error',
      message: 'Описание (description) пустое — нужно для поиска и SEO.',
    });
  } else if (metadata.description.trim().length < 20) {
    issues.push({
      id: 'description-short',
      severity: 'warning',
      message: 'Описание короче 20 символов — лучше сделать информативнее.',
    });
  }

  if (metadata.roles.length === 0) {
    issues.push({
      id: 'roles-empty',
      severity: 'warning',
      message: 'Не выбрана целевая аудитория (complexity-badge).',
    });
  }

  const h1 = firstHeadingLine(body, 1);
  const h2 = firstHeadingLine(body, 2);

  if (h1 === -1) {
    issues.push({ id: 'no-h1', severity: 'error', message: 'В тексте нет заголовка H1 (# Заголовок).' });
  }

  if (h1 !== -1 && h2 !== -1 && h2 < h1) {
    issues.push({
      id: 'h2-before-h1',
      severity: 'error',
      message: 'Заголовок H2 идёт раньше H1 — нарушена структура статьи.',
    });
  }

  if (!/<div class="article-tags">/.test(body)) {
    issues.push({
      id: 'no-article-tags',
      severity: 'warning',
      message: 'Нет блока article-tags — нажмите «Обновить блоки меток».',
    });
  }

  if (!/<span class="complexity-badge">/.test(body)) {
    issues.push({
      id: 'no-badges',
      severity: 'warning',
      message: 'Нет complexity-badge для аудитории.',
    });
  }

  if (!/^\s*---\s*$/m.test(body)) {
    issues.push({
      id: 'no-section-separator',
      severity: 'warning',
      message: 'Рекомендуется разделитель --- после блока метаданных в теле.',
    });
  }

  if (metadata.includePlayImport && !/^import ExternalPlayEmbed/m.test(body)) {
    issues.push({
      id: 'missing-play-import',
      severity: 'warning',
      message: 'Включён шаблон Play, но нет import ExternalPlayEmbed.',
    });
  }

  if (!body.trim().endsWith('---')) {
    issues.push({
      id: 'no-trailing-hr',
      severity: 'warning',
      message: 'Статья не заканчивается --- (trailing HR) — принято в энциклопедии.',
    });
  }

  return issues;
}

export function lintSummary(issues: LintIssue[]): { errors: number; warnings: number } {
  return {
    errors: issues.filter((i) => i.severity === 'error').length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
  };
}
