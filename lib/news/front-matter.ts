/**
 * A tiny front-matter reader for our own content files: a `---` block of `key: value` lines at
 * the very top. Values may be bare or wrapped in double quotes (with `\"` and `\\` escapes).
 * No nesting, lists or YAML features — anything else is a format error, never code.
 */
export type FrontMatter = Record<string, string>;

export function parseFrontMatter(raw: string): { data: FrontMatter; body: string } {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (!text.startsWith("---\n")) return { data: {}, body: text };
  const end = text.indexOf("\n---", 4);
  if (end === -1) throw new Error("Front matter is not closed with ---");
  const after = text.indexOf("\n", end + 4);
  const block = text.slice(4, end);
  const body = after === -1 ? "" : text.slice(after + 1);

  const data: FrontMatter = {};
  for (const line of block.split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const match = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!match) throw new Error(`Bad front-matter line: ${line}`);
    const [, key, rawValue] = match as unknown as [string, string, string];
    data[key] = unquote(rawValue.trim());
  }
  return { data, body };
}

function unquote(value: string): string {
  if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1).replace(/\\(["\\])/g, "$1");
  }
  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value;
}
