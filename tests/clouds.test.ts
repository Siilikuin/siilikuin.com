// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setUpCloudToggle } from "../src/lib/clouds";

const root = document.documentElement;
let button: HTMLButtonElement;

function open() {
  button = document.createElement("button");
  setUpCloudToggle(button);
}

beforeEach(() => {
  delete root.dataset.clouds;
  localStorage.clear();
});
afterEach(() => vi.restoreAllMocks());

describe("the cloud button", () => {
  it("says what it will do", () => {
    open();
    expect(button.textContent).toBe("Pause the clouds");
    root.dataset.clouds = "paused";
    open();
    expect(button.textContent).toBe("Let the clouds drift");
  });

  it("stops the clouds and remembers it", () => {
    open();
    button.click();
    expect(root.dataset.clouds).toBe("paused");
    expect(localStorage.getItem("clouds")).toBe("paused");
    expect(button.textContent).toBe("Let the clouds drift");
  });

  it("starts them again and forgets it", () => {
    open();
    button.click();
    button.click();
    expect(root.dataset.clouds).toBeUndefined();
    expect(localStorage.getItem("clouds")).toBeNull();
    expect(button.textContent).toBe("Pause the clouds");
  });

  it("works when storage is blocked", () => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(blocked);
    open();
    button.click();
    expect(button.textContent).toBe("Let the clouds drift");
    button.click();
    expect(button.textContent).toBe("Pause the clouds");
  });
});
