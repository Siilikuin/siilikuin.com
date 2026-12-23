import * as fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import { ITERATIONS, lock, unlock, type Puzzle } from "../src/lib/puzzle";
import { fuzz } from "./fuzz";

const FAST = 2;
const bytes = (text: string) => Buffer.from(text, "base64");

describe("the puzzle", () => {
  it("costs three million rounds, about half a second", () => {
    expect(ITERATIONS).toBe(3_000_000);
  });

  it("uses the full cost unless told otherwise", async () => {
    const puzzle = await lock("secret");
    await expect(unlock(puzzle, FAST)).rejects.toThrow();
    expect(await unlock(puzzle)).toBe("secret");
    expect(await unlock(puzzle, ITERATIONS)).toBe("secret");
  }, 30_000);

  it("can still open a puzzle made earlier", async () => {
    const earlier: Puzzle = {
      salt: "cDn6EB/g27Z91cYK9C8DkA==",
      iv: "A+AZNGgW42oKF+0h",
      data: "5/18ZTFFKcSP/DQxSRfSLCeF2bMEQE3Ur2LfsdgUbcAB",
    };
    expect(await unlock(earlier, FAST)).toBe("Hyvää päivää");
  });

  it("has a fresh 16-byte salt and 12-byte IV every time", async () => {
    const [one, two] = [await lock("same", FAST), await lock("same", FAST)];
    expect(bytes(one.salt)).toHaveLength(16);
    expect(bytes(one.iv)).toHaveLength(12);
    expect(one.salt).not.toBe(two.salt);
    expect(one.iv).not.toBe(two.iv);
    expect(one.data).not.toBe(two.data);
  });

  it("keeps the key inside Web Crypto", async () => {
    const derive = vi.spyOn(crypto.subtle, "deriveKey");
    await lock("secret", FAST);
    const key = (await derive.mock.results[0].value) as CryptoKey;
    expect(key.extractable).toBe(false);
  });

  it("gives back any text exactly", async () => {
    await fc.assert(
      fc.property(fc.string({ unit: "binary", maxLength: 2000 }), async (text) => {
        expect(await unlock(await lock(text, FAST), FAST)).toBe(text);
      }),
      fuzz(),
    );
  });

  it("keeps an invisible mark at the start", async () => {
    expect(await unlock(await lock("\uFEFFhello", FAST), FAST)).toBe("\uFEFFhello");
  });

  it("refuses a puzzle with any bit changed", async () => {
    const field = fc.constantFrom("salt" as const, "iv" as const, "data" as const);
    await fc.assert(
      fc.property(fc.string({ minLength: 1 }), field, fc.nat(), fc.nat(7), async (text, name, at, bit) => {
        const puzzle = await lock(text, FAST);
        const changed = bytes(puzzle[name]);
        changed[at % changed.length] ^= 1 << bit;
        await expect(unlock({ ...puzzle, [name]: changed.toString("base64") }, FAST)).rejects.toThrow();
      }),
      fuzz(),
    );
  });
});
