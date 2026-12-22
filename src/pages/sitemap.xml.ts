import type { APIRoute } from "astro";
import { published, urlOf } from "../lib/articles";
import { SITE_URL } from "../lib/site";

const PAGES = ["/", "/software", "/case-studies", "/blog", "/about"];

export const GET: APIRoute = async () => {
  const articles = [...(await published("blog")), ...(await published("case-studies"))];
  const urls = [...PAGES, ...articles.map(urlOf)].map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
  ].join("\n");
  return new Response(`${xml}\n`, { headers: { "Content-Type": "application/xml" } });
};
