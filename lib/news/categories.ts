/** Guides & News categories. Labels live in next-intl (`News.categories.*`). */
export const NEWS_CATEGORIES = ["guides", "pta", "buying-advice"] as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export function isNewsCategory(value: string): value is NewsCategory {
  return (NEWS_CATEGORIES as readonly string[]).includes(value);
}

export const newsHref = (slug: string) => `/news/${slug}`;
export const newsCategoryHref = (category: NewsCategory) => `/news/category/${category}`;
