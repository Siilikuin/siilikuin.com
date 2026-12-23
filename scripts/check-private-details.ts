/* Fails the build if a private detail can be read in the finished site. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { isReadable } from "./readable.ts";

const root = join(import.meta.dirname, "..");
const dist = process.argv[2] ?? join(root, "dist");
const details = JSON.parse(readFileSync(join(root, "src/lib/private-details.json"), "utf8")) as Record<string, string>;

const files = readdirSync(dist, { recursive: true, encoding: "utf8" })
  .map((name) => join(dist, name))
  .filter((file) => statSync(file).isFile());
if (files.length === 0) throw new Error(`Nothing to check in ${dist}`);

const leaks = files.flatMap((file) => {
  const text = readFileSync(file, "utf8");
  return Object.entries(details)
    .filter(([, value]) => isReadable(value, text))
    .map(([name]) => `${relative(dist, file)}: ${name}`);
});

if (leaks.length > 0) {
  console.error(`Private details can be read in the built site:\n${leaks.join("\n")}`);
  process.exit(1);
}
console.log(`Private details: none readable in ${files.length} files.`);
