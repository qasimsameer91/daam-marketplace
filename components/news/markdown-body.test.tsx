import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { parseMarkdown, type Block } from "@/lib/news/markdown";
import { MarkdownBody } from "./markdown-body";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={`/en${href}`}>{children}</a>
  ),
}));

describe("MarkdownBody", () => {
  it("renders the subset as elements", () => {
    const { blocks } = parseMarkdown(
      "## Check\n\nSee **this** and [PTA](https://pta.gov.pk) or [guide](/pta-guide).\n\n- [ ] Box\n\n1. One",
    );
    const { container } = render(<MarkdownBody blocks={blocks} />);
    expect(screen.getByRole("heading", { level: 2, name: "Check" })).toBeInTheDocument();
    expect(container.querySelector("strong")?.textContent).toBe("this");
    const ext = screen.getByRole("link", { name: "PTA" });
    expect(ext).toHaveAttribute("href", "https://pta.gov.pk");
    expect(ext).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: "guide" })).toHaveAttribute("href", "/en/pta-guide");
    expect(container.querySelector("[data-checklist] li")?.textContent).toBe("Box");
    expect(container.querySelector("ol li")?.textContent).toBe("One");
  });

  it("shows a <script> in content as text, never as an element", () => {
    const { blocks } = parseMarkdown(
      '<script>window.hacked = true</script>\n\n<img src=x onerror="alert(1)">',
    );
    const { container } = render(<MarkdownBody blocks={blocks} />);
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain("<script>window.hacked = true</script>");
  });

  it("drops an unsafe link in a hand-built tree", () => {
    const blocks: Block[] = [
      {
        type: "paragraph",
        content: [{ type: "link", href: "javascript:alert(1)", text: "x" }],
      },
    ];
    const { container } = render(<MarkdownBody blocks={blocks} />);
    expect(container.querySelector("a")).toBeNull();
    expect(container.textContent).toBe("x");
  });
});
