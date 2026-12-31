import { z } from "zod";
import { NEWS_CATEGORIES } from "./categories";
import { parseFrontMatter } from "./front-matter";
import { parseMarkdown, type Block } from "./markdown";

export const NEWS_LOCALES = ["en", "ur"] as const;
export type NewsLocale = (typeof NEWS_LOCALES)[number];

/**
 * Front matter of a guide file (`content/news/<slug>.<locale>.md`).
 * - `published` is optional (YYYY-MM-DD). Leave it out until the owner sets a real date: no date
 *   is shown, JSON-LD omits datePublished, and the RSS item has no pubDate.
 * - `sources` is optional; otherwise a trailing "Sources:" / "ماخذ:" / "ذرائع:" line is used.
 */
const frontMatterSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(320),
  category: z.enum(NEWS_CATEGORIES),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  published: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)), "Invalid date")
    .optional(),
  sources: z.string().trim().min(1).optional(),
});

export type NewsArticle = Omit<z.infer<typeof frontMatterSchema>, "sources"> & {
  locale: NewsLocale;
  blocks: Block[];
  sources: string | null;
};

const FILE_NAME = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(en|ur)\.md$/;

/** `pta-guide.ur.md` → { slug, locale }, or null for files that are not guides. */
export function parseFileName(fileName: string): { slug: string; locale: NewsLocale } | null {
  const match = FILE_NAME.exec(fileName);
  if (!match) return null;
  return { slug: match[1]!, locale: match[2] as NewsLocale };
}

/** Parse and validate one guide file. Throws with the file name on any format problem. */
export function parseArticle(fileName: string, raw: string): NewsArticle {
  const file = parseFileName(fileName);
  if (!file) throw new Error(`${fileName}: expected <slug>.<en|ur>.md`);
  const { data, body } = parseFrontMatter(raw);
  const result = frontMatterSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`${fileName}: ${result.error.issues.map((i) => i.path.join(".")).join(", ")}`);
  }
  if (result.data.slug !== file.slug) {
    throw new Error(`${fileName}: front-matter slug "${result.data.slug}" ≠ file name`);
  }
  const { blocks, sources } = parseMarkdown(body);
  return {
    ...result.data,
    locale: file.locale,
    blocks,
    sources: result.data.sources ?? sources,
  };
}
