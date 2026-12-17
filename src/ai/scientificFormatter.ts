export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'code'; value: string }
  | { type: 'math'; tex: string };

export type FormattedBlock =
  | { type: 'paragraph'; tokens: InlineToken[] }
  | { type: 'display-math'; tex: string }
  | { type: 'unordered-list'; items: InlineToken[][] }
  | { type: 'ordered-list'; items: InlineToken[][] };

const INLINE_PATTERN = /(\$[^$\n]+?\$|\\\(.+?\\\)|\*\*[^*\n]+?\*\*|`[^`\n]+?`)/g;

/**
 * Safely tokenizes plain text with optional Markdown emphasis, inline code,
 * and KaTeX TeX delimiters without ever emitting raw HTML.
 */
export function parseInlineTokens(line: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let cursor = 0;

  for (const match of line.matchAll(INLINE_PATTERN)) {
    const raw = match[0];
    const start = match.index ?? 0;

    if (start > cursor) {
      tokens.push({ type: 'text', value: line.slice(cursor, start) });
    }

    if (raw.startsWith('$') && raw.endsWith('$') && raw.length > 2) {
      tokens.push({ type: 'math', tex: raw.slice(1, -1).trim() });
    } else if (raw.startsWith('\\(') && raw.endsWith('\\)') && raw.length > 4) {
      tokens.push({ type: 'math', tex: raw.slice(2, -2).trim() });
    } else if (raw.startsWith('**') && raw.endsWith('**') && raw.length > 4) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('`') && raw.endsWith('`') && raw.length > 2) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) });
    } else {
      tokens.push({ type: 'text', value: raw });
    }

    cursor = start + raw.length;
  }

  if (cursor < line.length) {
    tokens.push({ type: 'text', value: line.slice(cursor) });
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', value: line }];
}

/**
 * Splits a multi-line message into display KaTeX blocks ($$...$$ or \[...\]),
 * structured lists, and paragraphs safely.
 */
export function parseFormattedBlocks(content: string): FormattedBlock[] {
  const normalized = content.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const blocks: FormattedBlock[] = [];
  const blockSplitPattern = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\])/g;
  const parts = normalized.split(blockSplitPattern);

  for (const part of parts) {
    const segment = part.trim();
    if (!segment) continue;

    if (segment.startsWith('$$') && segment.endsWith('$$') && segment.length > 4) {
      blocks.push({ type: 'display-math', tex: segment.slice(2, -2).trim() });
      continue;
    }

    if (segment.startsWith('\\[') && segment.endsWith('\\]') && segment.length > 4) {
      blocks.push({ type: 'display-math', tex: segment.slice(2, -2).trim() });
      continue;
    }

    const lines = segment.split('\n');
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line) {
        i++;
        continue;
      }

      if (/^[-*]\s+/.test(line)) {
        const items: InlineToken[][] = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push(parseInlineTokens(lines[i].trim().replace(/^[-*]\s+/, '')));
          i++;
        }
        blocks.push({ type: 'unordered-list', items });
        continue;
      }

      if (/^\d+[.)]\s+/.test(line)) {
        const items: InlineToken[][] = [];
        while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
          items.push(parseInlineTokens(lines[i].trim().replace(/^\d+[.)]\s+/, '')));
          i++;
        }
        blocks.push({ type: 'ordered-list', items });
        continue;
      }

      const paragraphLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^[-*]\s+/.test(lines[i].trim()) &&
        !/^\d+[.)]\s+/.test(lines[i].trim())
      ) {
        paragraphLines.push(lines[i].trim());
        i++;
      }

      blocks.push({
        type: 'paragraph',
        tokens: parseInlineTokens(paragraphLines.join(' ')),
      });
    }
  }

  return blocks;
}
