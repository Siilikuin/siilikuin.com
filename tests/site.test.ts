import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { navigation, navItemColor } from "../src/lib/navigation";
import { MINISIGN_PUBLIC_KEY } from "../src/lib/site";

const root = join(import.meta.dirname, "..");

it("shows the same signing key that people download", () => {
  const file = readFileSync(join(root, "public/minisign.pub"), "utf8");
  expect(file.trim().split("\n").at(-1)).toBe(MINISIGN_PUBLIC_KEY);
});

it("makes Contact, and only Contact, stand out in the menu", () => {
  const colors = navigation.map((item) => [item.href, navItemColor(item)] as const);
  const [, contact] = colors.find(([href]) => href === "/contact")!;
  expect(contact).toContain("text-fg-seafoam");
  expect(colors.filter(([, color]) => color === contact)).toHaveLength(1);
});
