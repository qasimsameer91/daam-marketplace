/** RSS 2.0 for Guides & News. Pure: every value is XML-escaped; items without a date get no pubDate. */
export function escapeXml(value: string): string {
  return (
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;")
      // Control characters are not allowed in XML 1.0.
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
  );
}

export type RssItem = {
  title: string;
  description: string;
  url: string;
  category: string;
  /** YYYY-MM-DD; omitted until the owner sets a real publish date. */
  published?: string;
};

export function buildRss(input: {
  title: string;
  description: string;
  link: string;
  selfUrl: string;
  language: string;
  items: RssItem[];
}): string {
  const items = input.items
    .map((item) =>
      [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.url)}</guid>`,
        `      <description>${escapeXml(item.description)}</description>`,
        `      <category>${escapeXml(item.category)}</category>`,
        ...(item.published
          ? [`      <pubDate>${new Date(`${item.published}T00:00:00Z`).toUTCString()}</pubDate>`]
          : []),
        "    </item>",
      ].join("\n"),
    )
    .join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(input.title)}</title>`,
    `    <link>${escapeXml(input.link)}</link>`,
    `    <description>${escapeXml(input.description)}</description>`,
    `    <language>${escapeXml(input.language)}</language>`,
    `    <atom:link href="${escapeXml(input.selfUrl)}" rel="self" type="application/rss+xml"/>`,
    ...(items ? [items] : []),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
