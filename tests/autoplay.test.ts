// @vitest-environment jsdom
import * as fc from "fast-check";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { startVideos } from "../src/lib/autoplay";
import { fuzz } from "./fuzz";

let video: HTMLVideoElement;
let paused: boolean;
let onScreen: (visible: boolean) => void;
let threshold: unknown;
let observed: Element[];
let motion: EventTarget & { matches: boolean };
let hidden: boolean;
let askedFor: string[];

function open({
  lessMotion = false,
  saveData = undefined as boolean | undefined,
  html = "<video data-autoplay></video>",
} = {}) {
  document.body.innerHTML = html;
  video = document.querySelector("video")!;
  paused = true;
  hidden = false;
  observed = [];
  Object.defineProperty(video, "paused", { get: () => paused });
  Object.defineProperty(document, "hidden", { get: () => hidden, configurable: true });
  Object.defineProperty(navigator, "connection", {
    value: saveData === undefined ? undefined : { saveData },
    configurable: true,
  });
  video.play = vi.fn(() => {
    if (paused) {
      paused = false;
      video.dispatchEvent(new Event("play"));
    }
    return Promise.resolve();
  });
  video.pause = vi.fn(() => {
    if (paused) return;
    paused = true;
    video.dispatchEvent(new Event("pause"));
  });
  motion = Object.assign(new EventTarget(), { matches: lessMotion });
  askedFor = [];
  vi.stubGlobal("matchMedia", (query: string) => {
    askedFor.push(query);
    return motion;
  });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void, options: { threshold: number }) {
        onScreen = (isIntersecting) => {
          callback([{ isIntersecting }]);
        };
        threshold = options.threshold;
      }
      observe(element: Element) {
        observed.push(element);
      }
    },
  );
  startVideos();
}

const changeMotion = (matches: boolean) => {
  motion.matches = matches;
  motion.dispatchEvent(new Event("change"));
};

describe("a video", () => {
  beforeEach(() => {
    open();
  });

  it("plays once 40 % of it is on screen, and stops when it leaves", () => {
    expect(askedFor).toEqual(["(prefers-reduced-motion: reduce)"]);
    expect(observed).toEqual([video]);
    expect(threshold).toBe(0.4);
    expect(paused).toBe(true);
    onScreen(true);
    expect(paused).toBe(false);
    onScreen(false);
    expect(paused).toBe(true);
    onScreen(true);
    expect(paused).toBe(false);
  });

  it("stays stopped after the visitor stops it, until they start it", () => {
    onScreen(true);
    video.pause();
    onScreen(false);
    onScreen(true);
    expect(paused).toBe(true);
    void video.play();
    onScreen(false);
    onScreen(true);
    expect(paused).toBe(false);
  });

  it("carries on after the browser stopped it in a hidden tab", () => {
    onScreen(true);
    hidden = true;
    video.pause();
    hidden = false;
    onScreen(true);
    expect(paused).toBe(false);
  });

  it("still notices the visitor's own pause after one of ours", () => {
    onScreen(true);
    onScreen(false);
    onScreen(true);
    video.pause();
    onScreen(true);
    expect(paused).toBe(true);
  });

  it("does not pause what is already stopped", () => {
    onScreen(false);
    expect(video.pause).not.toHaveBeenCalled();
    onScreen(true);
    video.pause();
    onScreen(true);
    expect(paused).toBe(true);
  });

  it("stops, and stays stopped, once the visitor asks for less motion", () => {
    onScreen(true);
    changeMotion(true);
    expect(paused).toBe(true);
    onScreen(true);
    expect(paused).toBe(true);
  });

  it("keeps playing when the visitor allows motion", () => {
    onScreen(true);
    changeMotion(false);
    expect(paused).toBe(false);
  });

  it("puts up with a browser that refuses to play", async () => {
    const refused = Promise.reject(new DOMException("low power", "NotAllowedError"));
    const caught = vi.spyOn(refused, "catch");
    video.play = () => refused;
    onScreen(true);
    expect(caught).toHaveBeenCalled();
    await expect(caught.mock.results[0].value).resolves.toBeUndefined();
  });
});

describe("no video starts", () => {
  it.each([
    ["with less motion", { lessMotion: true }],
    ["with less data", { saveData: true }],
    ["without data-autoplay", { html: "<video></video>" }],
  ])("%s", (_, options) => {
    open(options);
    expect(observed).toEqual([]);
  });

  it("but one does when the browser has a connection and saves no data", () => {
    open({ saveData: false });
    expect(observed).toEqual([video]);
  });
});

/** Whatever happens in whatever order, compared with the rules written out plainly. */
it("follows the visitor through any series of events", async () => {
  const step = fc.constantFrom("on", "off", "visitor plays", "visitor pauses");
  await fc.assert(
    fc.property(fc.array(step, { maxLength: 30 }), (steps) => {
      open();
      let stoppedByVisitor = false;
      let playing = false;
      for (const event of steps) {
        if (event === "on") {
          onScreen(true);
          playing ||= !stoppedByVisitor;
        } else if (event === "off") {
          onScreen(false);
          playing = false;
        } else if (event === "visitor plays") {
          void video.play();
          stoppedByVisitor &&= playing;
          playing = true;
        } else {
          video.pause();
          stoppedByVisitor ||= playing;
          playing = false;
        }
        expect(!paused, `${steps.join(", ")} at "${event}"`).toBe(playing);
      }
    }),
    fuzz(),
  );
});
