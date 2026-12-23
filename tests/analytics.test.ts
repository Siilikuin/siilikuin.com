import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import * as fc from "fast-check";
import { expect, it } from "vitest";
import { fuzz } from "./fuzz";

/** The script is made in another repository; this checks what this site relies on, and what /privacy promises. */
const SCRIPT = readFileSync(join(import.meta.dirname, "../public/analytics.js"), "utf8");

type Captured = [event: string, properties: Record<string, string>];
interface Options {
  cookieless_mode: string;
  autocapture: boolean;
  disable_session_recording: boolean;
  before_send: (event: { properties: Record<string, string> }) => { properties: Record<string, string> };
}

class Anchor {
  href: string;
  protocol: string;
  constructor(href: string) {
    this.href = href;
    this.protocol = new URL(href).protocol;
  }
}

function load(address = "https://siilikuin.com/software") {
  const handlers: Record<string, (event: object) => void> = {};
  const added: { src: string }[] = [];
  const window: { posthog?: { _i: [string, Options][]; capture?: (...args: Captured) => void } } = {};
  runInNewContext(SCRIPT, {
    window,
    URL,
    location: new URL(address),
    HTMLAnchorElement: Anchor,
    document: {
      readyState: "complete",
      createElement: () => ({}),
      head: { append: (node: { src: string }) => added.push(node) },
    },
    addEventListener: (type: string, handler: (event: object) => void) => (handlers[type] = handler),
  });
  const captured: Captured[] = [];
  if (window.posthog) window.posthog.capture = (event, properties) => captured.push([event, { ...properties }]);
  const click = (href: string) => {
    handlers.click({ type: "click", composedPath: () => [new Anchor(href)] });
    return captured.at(-1);
  };
  return { added, captured, click, options: window.posthog?._i[0][1] };
}

it("does nothing outside the real site", () => {
  expect(load("http://localhost:4321/").added).toEqual([]);
  expect(load("https://siilikuin.com.example.org/").added).toEqual([]);
  expect(load().added).toHaveLength(1);
});

it("stores nothing in the browser and records no sessions, as /privacy says", () => {
  expect(load().options).toMatchObject({
    cookieless_mode: "always",
    autocapture: false,
    disable_session_recording: true,
  });
});

it("names the event for a link", () => {
  const { click } = load();
  expect(click("https://siilikuin.com/minisign.pub")).toBeUndefined();
  expect(click("https://example.com/")).toEqual(["link to another site", { to: "https://example.com/" }]);
  expect(click("https://example.com/a%20b.zip")?.[1].file).toBe("a b.zip");
  expect(click("https://www.youtube.com/watch?v=1")?.[0]).toBe("video opened");
});

it("counts a click on any address without crashing, even with a stray %", async () => {
  const { click } = load();
  expect(click("https://example.com/100%.zip")?.[1].file).toBe("100%.zip");
  await fc.assert(
    fc.property(fc.webUrl({ withFragments: true, withQueryParameters: true }), fc.string(), (address, extra) => {
      const { href } = new URL(address.replace(/([?#]|$)/, `/${extra}%$1`));
      expect(click(href)?.[1].to).toBe(href);
    }),
    fuzz(),
  );
});

it("drops what follows ? and # from recorded addresses, except campaign tags", async () => {
  const { options } = load();
  const text = fc.stringMatching(/^[a-z]{8,12}$/);
  await fc.assert(
    fc.property(text, text, (secret, tag) => {
      const event = { properties: { $current_url: `https://siilikuin.com/?q=${secret}&utm_source=${tag}#${secret}` } };
      expect(options!.before_send(event).properties.$current_url).toBe(`https://siilikuin.com/?utm_source=${tag}`);
    }),
    fuzz(),
  );
});
