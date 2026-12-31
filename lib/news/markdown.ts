/**
 * A small, safe Markdown subset for our guide files, parsed into a plain data tree that React
 * renders as elements (never as HTML). Supported: `##` / `###` headings, paragraphs, `-` lists
 * (with optional `[ ]` / `[x]` checkboxes), `1.` lists, `**bold**`, `` `code` `` and links whose
 * target is `https://…` or an internal path (`/…`). Anything else — raw HTML included — is text.
 */
export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "code"; text: string }
  | { type: "link"; href: string; text: string };

export type ListItem = { checkbox: boolean; content: Inline[] };

export type Block =
  | { type: "heading"; level: 2 | 3; content: Inline[]; id: string }
  | { type: "paragraph"; content: Inline[] }
  | { type: "list"; ordered: boolean; items: ListItem[] };

/** Labels that start a "Sources:" line (en + ur). The line is lifted out of the body. */
const SOURCE_LABELS = ["Sources:", "Source:", "ماخذ:", "ذرائع:"];

export type ParsedMarkdown = { blocks: Block[]; sources: string | null };

const UL = /^\s*[-*+]\s+(.*)$/;
const OL = /^\s*\d+[.)]\s+(.*)$/;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const CHECKBOX = /^\[( |x|X)\]\s+/;

/** True for `https://host/...` or a single-slash internal path. Everything else is not a link. */
export function isSafeHref(href: string): boolean {
  if (href.startsWith("/")) return !href.startsWith("//") && !href.includes("\\");
  try {
    const url = new URL(href);
    return url.protocol === "https:" && url.hostname.length > 0;
  } catch {
    return false;
  }
}

export function parseInline(source: string): Inline[] {
  const out: Inline[] = [];
  const pushText = (text: string) => {
    if (!text) return;
    const last = out.at(-1);
    if (last?.type === "text") last.text += text;
    else out.push({ type: "text", text });
  };
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    if (rest.startsWith("`")) {
      const end = source.indexOf("`", i + 1);
      if (end > i + 1) {
        out.push({ type: "code", text: source.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if (rest.startsWith("**")) {
      const end = source.indexOf("**", i + 2);
      if (end > i + 2) {
        out.push({ type: "strong", text: source.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }
    if (rest.startsWith("[")) {
      const link = /^\[([^\]\n]+)\]\(([^()\s]+)\)/.exec(rest);
      if (link) {
        const [whole, text, href] = link as unknown as [string, string, string];
        if (isSafeHref(href)) out.push({ type: "link", href, text });
        else pushText(text);
        i += whole.length;
        continue;
      }
    }
    // Plain text up to the next possible marker.
    const next = rest.slice(1).search(/[`*[]/);
    const len = next === -1 ? rest.length : next + 1;
    pushText(rest.slice(0, len));
    i += len;
  }
  return out;
}

/** Stable heading id: ASCII slug, or `section-N` for non-Latin (Urdu) headings. */
function headingId(text: string, index: number, used: Set<string>): string {
  let id = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
  if (!id) id = `section-${index}`;
  let unique = id;
  for (let n = 2; used.has(unique); n++) unique = `${id}-${n}`;
  used.add(unique);
  return unique;
}

export function parseMarkdown(body: string): ParsedMarkdown {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  const usedIds = new Set<string>();
  let sources: string | null = null;
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: { checkbox: boolean; raw: string }[] } | null = null;
  let seenContent = false;
  let headings = 0;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const text = paragraph.join(" ").trim();
    paragraph = [];
    const label = SOURCE_LABELS.find((l) => text.startsWith(l));
    if (label) {
      sources = text.slice(label.length).trim();
      return;
    }
    blocks.push({ type: "paragraph", content: parseInline(text) });
    seenContent = true;
  };
  const flushList = () => {
    if (!list) return;
    const items: ListItem[] = list.items.map((item) => ({
      checkbox: item.checkbox,
      content: parseInline(item.raw),
    }));
    blocks.push({ type: "list", ordered: list.ordered, items });
    list = null;
    seenContent = true;
  };

  for (const line of lines) {
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      const [, hashes, text] = heading as unknown as [string, string, string];
      // The page shows the front-matter title as <h1>, so a leading "# Title" is dropped.
      if (hashes.length === 1 && !seenContent) continue;
      const level = hashes.length >= 3 ? 3 : 2;
      blocks.push({
        type: "heading",
        level,
        content: parseInline(text),
        id: headingId(text, ++headings, usedIds),
      });
      seenContent = true;
      continue;
    }
    const ul = UL.exec(line);
    const ol = ul ? null : OL.exec(line);
    if (ul || ol) {
      flushParagraph();
      const ordered = Boolean(ol);
      if (list && list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      let text = (ul ?? ol)![1]!;
      const box = ordered ? null : CHECKBOX.exec(text);
      if (box) text = text.slice(box[0].length);
      list.items.push({ checkbox: Boolean(box), raw: text.trim() });
      continue;
    }
    if (list) {
      // An indented continuation line belongs to the last list item.
      if (/^\s+/.test(line) && list.items.length) {
        list.items.at(-1)!.raw += ` ${line.trim()}`;
        continue;
      }
      flushList();
    }
    paragraph.push(line.trim());
  }
  flushParagraph();
  flushList();
  return { blocks, sources };
}

/** Plain text of inline content (for ids, excerpts and feeds). */
export function inlineText(content: Inline[]): string {
  return content.map((c) => c.text).join("");
}
