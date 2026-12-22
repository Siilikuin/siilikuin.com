import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";

const article = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  /** Drafts are left out of the site. */
  draft: z.boolean().default(false),
});

export const collections = {
  blog: defineCollection({ loader: glob({ pattern: "**/*.md", base: "src/content/blog" }), schema: article }),
  "case-studies": defineCollection({
    loader: glob({ pattern: "**/*.md", base: "src/content/case-studies" }),
    schema: article,
  }),
};
