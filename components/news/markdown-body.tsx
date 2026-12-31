import { Square } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { isSafeHref, type Block, type Inline } from "@/lib/news/markdown";

/**
 * Renders the parsed guide tree as React elements. Every string is a React text child, so
 * markup in a content file (e.g. `<script>`) is shown as text, never run.
 */
export function MarkdownBody({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((block, i) => renderBlock(block, i))}</>;
}

function renderBlock(block: Block, key: number): ReactNode {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h2 key={key} id={block.id} className="ap-static-h2 mt-6 scroll-mt-24">
          <InlineContent content={block.content} />
        </h2>
      ) : (
        <h3 key={key} id={block.id} className="mt-2 scroll-mt-24 text-xl font-semibold">
          <InlineContent content={block.content} />
        </h3>
      );
    case "paragraph":
      return (
        <p key={key}>
          <InlineContent content={block.content} />
        </p>
      );
    case "list": {
      const checklist = !block.ordered && block.items.every((item) => item.checkbox);
      if (checklist) {
        return (
          <ul key={key} className="flex flex-col gap-2" data-checklist="">
            {block.items.map((item, i) => (
              <li key={i} className="flex gap-3">
                <Square
                  aria-hidden
                  className="mt-1 size-5 shrink-0 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <span>
                  <InlineContent content={item.content} />
                </span>
              </li>
            ))}
          </ul>
        );
      }
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          key={key}
          className={`flex flex-col gap-2 ps-6 ${block.ordered ? "list-decimal" : "list-disc"}`}
        >
          {block.items.map((item, i) => (
            <li key={i} className="ps-1">
              <InlineContent content={item.content} />
            </li>
          ))}
        </Tag>
      );
    }
  }
}

function InlineContent({ content }: { content: Inline[] }) {
  return <>{content.map((part, i) => renderInline(part, i))}</>;
}

function renderInline(part: Inline, key: number): ReactNode {
  switch (part.type) {
    case "text":
      return part.text;
    case "strong":
      return (
        <strong key={key} className="font-semibold">
          {part.text}
        </strong>
      );
    case "code":
      // Codes like *#06# stay left-to-right inside Urdu text.
      return (
        <bdi key={key} dir="ltr">
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.92em]">
            {part.text}
          </code>
        </bdi>
      );
    case "link":
      // Re-checked here too, so a hand-built tree can't smuggle in another scheme.
      if (!isSafeHref(part.href)) return part.text;
      return part.href.startsWith("/") ? (
        <Link key={key} href={part.href}>
          {part.text}
        </Link>
      ) : (
        <a key={key} href={part.href} target="_blank" rel="noopener noreferrer">
          {part.text}
        </a>
      );
  }
}
