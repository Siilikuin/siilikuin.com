import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import { defineConfig, globalIgnores } from "eslint/config";
import ts from "typescript-eslint";

export default defineConfig([
  globalIgnores(["dist/", ".astro/", ".stryker-tmp/", "reports/", "drafts/", "public/analytics.js"]),
  js.configs.recommended,
  ts.configs.strict,
  astro.configs.recommended,
  {
    files: ["src/**/*.ts", "scripts/**/*.ts", "tests/**/*.ts"],
    extends: [ts.configs.strictTypeCheckedOnly],
    languageOptions: { parserOptions: { projectService: true } },
    rules: { "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }] },
  },
  {
    files: ["tests/**/*.ts"],
    rules: { "@typescript-eslint/unbound-method": "off" }, // expect(video.pause) only looks at it
  },
  {
    rules: {
      eqeqeq: "error",
      "@typescript-eslint/no-non-null-assertion": "off", // for elements our own pages always have
    },
  },
]);
