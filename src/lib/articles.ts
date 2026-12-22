import { getCollection, type CollectionEntry } from "astro:content";

export type Section = "blog" | "case-studies";
export type Article = CollectionEntry<Section>;

const WORDS_PER_MINUTE = 200;

/** Everything published in a section, newest first. */
export async function published(section: Section): Promise<Article[]> {
  const entries: Article[] = await getCollection(section, ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const urlOf = (article: Article) => `/${article.collection}/${article.id}`;

export const readingTime = (article: Article) => {
  const words = (article.body ?? "").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))} min read`;
};

export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
