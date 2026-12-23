import type { Parameters } from "fast-check";

/** Ordinary runs are short; the nightly one sets FUZZ_RUNS much higher. */
const runs = Number(process.env.FUZZ_RUNS ?? 100);
/** Every run tries something new, except when a seed is set: to repeat a failure, or for mutation tests. */
const seed = process.env.FUZZ_SEED;

export const fuzz = (share = 1): Parameters<unknown> => ({
  numRuns: runs * share,
  ...(seed !== undefined && { seed: Number(seed) }),
});
