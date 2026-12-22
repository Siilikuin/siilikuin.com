/* Fails the build if a private detail can be read in the finished site. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const dist = join(root, "dist");
const details = JSON.parse(readFileSync(join(root, "src/lib/private-details.json"), "utf8"));

const leaks = readdirSync(dist, { recursive: true })
  .map((name) => join(dist, name))
  .filter((file) => statSync(file).isFile())
  .flatMap((file) => {
    const text = readFileSync(file, "utf8");
    return Object.entries(details)
      .filter(([, value]) => text.includes(value))
      .map(([name]) => `${file}: ${name}`);
  });

if (leaks.length > 0) {
  console.error(`Private details can be read in the built site:\n${leaks.join("\n")}`);
  process.exit(1);
}
console.log("Private details: none readable in dist/.");
