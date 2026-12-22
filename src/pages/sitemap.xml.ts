import type { APIRoute } from "astro";
import { SITE_URL } from "../lib/site";

const PAGES = ["/", "/software", "/about", "/suomeksi", "/contact", "/privacy"];

export const GET: APIRoute = () => {
  const urls = PAGES.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
  ].join("\n");
  return new Response(`${xml}\n`, { headers: { "Content-Type": "application/xml" } });
};
