// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactDetails } from "../src/lib/contact-details";
import { unlock } from "../src/lib/puzzle";

vi.mock("../src/lib/puzzle", () => ({ unlock: vi.fn() }));

const DETAILS = { email: "someone@example.com", calendly: "https://calendly.com/someone", businessId: "1234567-8" };
const PUZZLE = { salt: "c2FsdA==", iv: "aXY=", data: "ZGF0YQ==" };

const part = (name: string) => document.querySelector<HTMLElement>(`[data-${name}]`)!;
const link = (name: string) => document.querySelector<HTMLAnchorElement>(`a[data-${name}]`)!;
const settle = () => vi.advanceTimersByTimeAsync(0);

function open() {
  document.body.innerHTML = `
    <contact-details data-salt="${PUZZLE.salt}" data-iv="${PUZZLE.iv}" data-data="${PUZZLE.data}"
      data-working="Working" data-copied="Copied" data-copy-failed="Failed">
      <div data-locked hidden><button data-show>Show</button></div>
      <dl data-details hidden tabindex="-1">
        <a data-email></a><button data-copy>Copy</button><span data-copy-status></span>
        <a data-calendly></a><dd data-business-id></dd>
      </dl>
      <p data-status></p>
      <p data-fallback>Write to us</p>
    </contact-details>`;
}

const clipboard = { writeText: vi.fn<(text: string) => Promise<void>>() };

beforeAll(() => {
  customElements.define("contact-details", ContactDetails);
  Object.defineProperty(navigator, "clipboard", { value: clipboard });
});
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("crypto", { subtle: {} });
  vi.mocked(unlock).mockReset().mockResolvedValue(JSON.stringify(DETAILS));
  clipboard.writeText.mockReset().mockResolvedValue();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("before the button is pressed", () => {
  it("offers the button instead of the hint, and works out nothing", () => {
    open();
    expect(part("fallback").hidden).toBe(true);
    expect(part("locked").hidden).toBe(false);
    expect(part("details").hidden).toBe(true);
    expect(unlock).not.toHaveBeenCalled();
  });

  it.each([
    ["no Web Crypto", {}],
    ["no crypto at all", undefined],
  ])("keeps the hint with %s", (_, crypto) => {
    vi.stubGlobal("crypto", crypto);
    open();
    expect(part("fallback").hidden).toBe(false);
    expect(part("locked").hidden).toBe(true);
  });
});

describe("the button", () => {
  it("says it is working, then shows the details and moves the focus there", async () => {
    open();
    part("show").click();
    expect(part("status").textContent).toBe("Working");
    expect(part("show").getAttribute("aria-disabled")).toBe("true");
    expect(part("details").hidden).toBe(true);
    await settle();
    expect(unlock).toHaveBeenCalledWith(PUZZLE);
    expect(link("email").href).toBe("mailto:someone@example.com");
    expect(part("email").textContent).toBe(DETAILS.email);
    expect(link("calendly").href).toBe(DETAILS.calendly);
    expect(part("business-id").textContent).toBe(DETAILS.businessId);
    expect(part("details").hidden).toBe(false);
    expect(document.activeElement).toBe(part("details"));
    expect(part("locked").hidden).toBe(true);
    expect(part("status").textContent).toBe("");
    expect(part("fallback").hidden).toBe(true);
  });

  it("does the work once, however often it is pressed", async () => {
    open();
    part("show").click();
    part("show").click();
    await settle();
    expect(unlock).toHaveBeenCalledTimes(1);
  });

  it("falls back to the hint when the puzzle can't be solved", async () => {
    vi.mocked(unlock).mockRejectedValue(new Error("no"));
    open();
    part("show").click();
    await settle();
    expect(part("fallback").hidden).toBe(false);
    expect(part("details").hidden).toBe(true);
    expect(part("locked").hidden).toBe(true);
    expect(part("status").textContent).toBe("");
  });
});

describe("the copy button", () => {
  beforeEach(async () => {
    open();
    part("show").click();
    await settle();
  });

  it("copies the address and says so for two seconds", async () => {
    part("copy").click();
    await settle();
    expect(clipboard.writeText).toHaveBeenCalledWith(DETAILS.email);
    expect(part("copy-status").textContent).toBe("Copied");
    await vi.advanceTimersByTimeAsync(1999);
    expect(part("copy-status").textContent).toBe("Copied");
    await vi.advanceTimersByTimeAsync(1);
    expect(part("copy-status").textContent).toBe("");
  });

  it("says when copying failed", async () => {
    clipboard.writeText.mockRejectedValue(new Error("denied"));
    part("copy").click();
    await settle();
    expect(part("copy-status").textContent).toBe("Failed");
  });

  it("starts the two seconds again on a second press", async () => {
    part("copy").click();
    await vi.advanceTimersByTimeAsync(1500);
    part("copy").click();
    await vi.advanceTimersByTimeAsync(1500);
    expect(part("copy-status").textContent).toBe("Copied");
    await vi.advanceTimersByTimeAsync(500);
    expect(part("copy-status").textContent).toBe("");
  });
});
