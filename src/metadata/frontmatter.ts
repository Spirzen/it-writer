export type FrontmatterData = {
  tags?: string[];
  title?: string;
  description?: string;
  related?: { title: string; doc: string }[];
};

export function splitFrontmatter(raw: string): { yaml: string | null; body: string } {
  const text = raw.replace(/^\uFEFF/, '');
  if (!text.startsWith('---')) {
    return { yaml: null, body: text.replace(/^\s+/, '') };
  }

  const end = text.indexOf('---', 3);
  if (end === -1) {
    return { yaml: null, body: text.replace(/^\s+/, '') };
  }

  return {
    yaml: text.slice(3, end).replace(/^\r?\n/, '').replace(/\r?\n$/, ''),
    body: text.slice(end + 3).replace(/^\r?\n/, ''),
  };
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  return trimmed;
}

function parseTagsArray(line: string): string[] {
  const match = line.match(/^tags:\s*\[([^\]]*)\]\s*$/);
  if (!match) return [];
  return match[1]
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function parseScalarLine(line: string): { key: string; value: string } | null {
  const match = line.match(/^([a-zA-Z0-9_-]+):\s*(.+)$/);
  if (!match) return null;
  return { key: match[1], value: unquote(match[2]) };
}

export function parseFrontmatterYaml(yaml: string | null): FrontmatterData {
  if (!yaml) return {};

  const data: FrontmatterData = {};
  const lines = yaml.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('tags:')) {
      data.tags = parseTagsArray(trimmed);
      i += 1;
      continue;
    }

    if (trimmed === 'related:') {
      const related: { title: string; doc: string }[] = [];
      i += 1;
      while (i < lines.length) {
        const relLine = lines[i];
        if (!relLine.startsWith('  - ')) break;

        const item: { title?: string; doc?: string } = {};
        i += 1;
        while (i < lines.length && /^\s{4}\w+:/.test(lines[i])) {
          const field = parseScalarLine(lines[i].trim());
          if (field?.key === 'title') item.title = field.value;
          if (field?.key === 'doc') item.doc = field.value;
          i += 1;
        }

        if (item.title && item.doc) {
          related.push({ title: item.title, doc: item.doc });
        }
      }
      data.related = related;
      continue;
    }

    const scalar = parseScalarLine(trimmed);
    if (scalar?.key === 'title') data.title = scalar.value;
    if (scalar?.key === 'description') data.description = scalar.value;
    i += 1;
  }

  return data;
}

export function parseFrontmatter(raw: string): { data: FrontmatterData; body: string } {
  const { yaml, body } = splitFrontmatter(raw);
  return { data: parseFrontmatterYaml(yaml), body };
}
