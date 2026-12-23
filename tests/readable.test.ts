import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isReadable } from "../scripts/readable";
import { fuzz } from "./fuzz";

const EMAIL = "someone@example.com";
const LINK = "https://calendly.com/someone-example";

const each = (text: string, change: (char: string) => string) => text.split("").map(change).join("");
const hex = (char: string) => char.charCodeAt(0).toString(16);

/** Ways to write a text so that a simple search misses it. */
const DISGUISES: Record<string, (text: string) => string> = {
  plain: (text) => text,
  capitals: (text) => text.toUpperCase(),
  backwards: (text) => text.split("").reverse().join(""),
  "decimal entities": (text) => each(text, (char) => `&#${char.charCodeAt(0)};`),
  "decimal entities without semicolons": (text) => each(text, (char) => `&#${char.charCodeAt(0)} `),
  "hex entities": (text) => each(text, (char) => `&#x${hex(char)};`),
  "hex entities without semicolons": (text) => each(text, (char) => `&#x${hex(char)} `),
  "hex entities in capitals": (text) => each(text, (char) => `&#X${hex(char).toUpperCase()};`),
  "entities escaped twice": (text) => each(text, (char) => `&amp;#${char.charCodeAt(0)};`),
  percent: (text) => each(text, (char) => `%${hex(char)}`),
  "percent escaped twice": (text) => each(text, (char) => `%25${hex(char)}`),
  "JavaScript \\x": (text) => each(text, (char) => `\\x${hex(char)}`),
  "JavaScript \\u": (text) => each(text, (char) => `\\u00${hex(char)}`),
  "JavaScript \\u{}": (text) => each(text, (char) => `\\u{${hex(char)}}`),
  "split by tags": (text) => each(text, (char) => `${char}<b class="x">`),
  "split by soft hyphens": (text) => text.split("").join("&shy;"),
  "split by entities that mean nothing": (text) => text.split("").join("&#x110000;"),
  "split by spaces": (text) => text.split("").join(" "),
  "zero-width spaces": (text) => text.split("").join("\u200b"),
  base64: (text) => Buffer.from(text).toString("base64"),
  "base64, one byte in": (text) => Buffer.from(`x${text}`).toString("base64"),
  "base64, two bytes in": (text) => Buffer.from(`xy${text}`).toString("base64"),
  "base64 with more after it": (text) => Buffer.from(`{"a":"${text}","b":1}`).toString("base64"),
};

/** Without the rare characters that look like an escape themselves, as in &#0@example.com. */
const address = fc.stringMatching(/^[a-z][a-z0-9.-]{3,20}@[a-z0-9-]{3,20}\.[a-z]{2,6}$/);

describe.each(Object.entries(DISGUISES))("%s", (_, disguise) => {
  it("is noticed", () => {
    expect(isReadable(EMAIL, `<p>${disguise(EMAIL)}</p>`)).toBe(true);
    expect(isReadable(LINK, `<a href="${disguise(LINK)}">Book</a>`)).toBe(true);
  });

  it("is noticed for any address, anywhere", async () => {
    await fc.assert(
      fc.property(address, fc.lorem(), fc.lorem(), (email, before, after) => {
        expect(isReadable(email, `${before} "${disguise(email)}" ${after}`)).toBe(true);
      }),
      fuzz(),
    );
  });
});

describe("isReadable", () => {
  it("finds a link without its https://", () => {
    expect(isReadable(LINK, "calendly.com/someone-example")).toBe(true);
    expect(isReadable(LINK.replace("https", "http"), "calendly.com/someone-example")).toBe(true);
  });

  it("finds an address made of named entities", () => {
    expect(isReadable("a@example.com", "a&commat;example&PERIOD;com")).toBe(true);
    expect(isReadable("a@example.com", "a&amp;commat;example.com")).toBe(true);
  });

  it("finds a business ID written as a VAT number", () => {
    expect(isReadable("1234567-8", "VAT FI12345678")).toBe(true);
  });

  it.each([
    ["nothing", ""],
    ["the hint on the contact page", "write to someone, at this domain"],
    ["a similar address", "someone@example.org"],
    ["an entity that stands for no character", "&#x110000; &#99999999; &nosuch;"],
    ["the site's own address", "<a href='https://example.com/'>example.com</a>"],
  ])("lets %s through", (_, text) => {
    expect(isReadable(EMAIL, text)).toBe(false);
  });

  it("never crashes, and never finds what isn't there", async () => {
    await fc.assert(
      fc.property(fc.string({ unit: "binary", maxLength: 500 }), (text) => {
        expect(isReadable("no-such-person@example.com", text)).toBe(false);
      }),
      fuzz(10),
    );
  });
});
