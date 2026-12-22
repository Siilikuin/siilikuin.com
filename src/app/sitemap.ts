import type { MetadataRoute } from "next";
import { allPosts } from "contentlayer/generated";
import { SITE_URL } from "../lib/site";

export const dynamic = "force-static";

const PAGES = ["", "/software", "/case-studies", "/blog", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = allPosts.filter((post) => !post.draft).map((post) => post.url);
  return [...PAGES, ...posts].map((path) => ({ url: `${SITE_URL}${path}` }));
}
