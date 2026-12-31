import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import en from "@/messages/en.json";
import ur from "@/messages/ur.json";
import { parseArticle } from "@/lib/news/article";
import { NewsListView } from "./news-list-view";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={`/en${href}`} {...rest}>
      {children}
    </a>
  ),
}));

// StaticPage's motion hook reads prefers-reduced-motion; jsdom has no matchMedia.
vi.stubGlobal(
  "matchMedia",
  (query: string) =>
    ({
      matches: true,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList,
);

afterEach(cleanup);

const article = parseArticle(
  "sample-guide.en.md",
  '---\ntitle: "Sample guide"\ndescription: "A short sample."\ncategory: guides\nslug: sample-guide\n---\n\nBody.\n',
);

function renderList(locale: "en" | "ur", articles: (typeof article)[]) {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? en : ur}>
      <NewsListView title="T" intro="I" active="pta" articles={articles} />
    </NextIntlClientProvider>,
  );
}

describe("NewsListView", () => {
  it("shows the empty state with a way back to all guides when a category has none", () => {
    renderList("en", []);
    expect(screen.getByText(en.News.emptyTitle)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: en.News.emptyCta })).toHaveAttribute(
      "href",
      "/en/news",
    );
    expect(screen.queryByRole("listitem", { name: /Sample/ })).toBeNull();
  });

  it("shows the Urdu empty state", () => {
    renderList("ur", []);
    expect(screen.getByText(ur.News.emptyTitle)).toBeInTheDocument();
  });

  it("lists guides with a count and marks the active chip", () => {
    renderList("en", [article]);
    expect(screen.getByText("1 guide")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sample guide" })).toHaveAttribute(
      "href",
      "/en/news/sample-guide",
    );
    expect(screen.getByRole("link", { name: en.News.categories.pta })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
