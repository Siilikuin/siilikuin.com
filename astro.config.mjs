import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://siilikuin.com",
  // /software.html rather than /software/index.html: GitHub Pages then serves it
  // as /software, the address it has always had.
  build: { format: "file", inlineStylesheets: "always" },
  trailingSlash: "never",
  // Addresses that used to be live.
  redirects: {
    "/blog": "/software",
    "/blog/taskusanakirja-code-signing-update": "/software",
    "/case-studies": "/software",
  },
  vite: { plugins: [tailwindcss()] },
});
