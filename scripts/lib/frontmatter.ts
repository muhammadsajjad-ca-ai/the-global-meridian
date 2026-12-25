import { parse, stringify } from 'yaml';

export interface ParsedDoc {
  data: Record<string, any>;
  body: string;
}

export function parseFrontmatter(text: string): ParsedDoc {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  return { data: (parse(m[1]) as Record<string, any>) ?? {}, body: m[2] };
}

export function toMarkdown(data: Record<string, unknown>, body: string): string {
  return `---\n${stringify(data, { lineWidth: 0 }).trimEnd()}\n---\n\n${body.trim()}\n`;
}
