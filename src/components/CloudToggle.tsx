"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "clouds";
const PAUSED = "paused";

/** Lets anyone stop the drifting clouds (WCAG 2.2.2), and remembers the choice. */
export default function CloudToggle() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    try {
      setPaused(localStorage.getItem(STORAGE_KEY) === PAUSED);
    } catch {
      // Storage can be blocked; the button still works for this visit.
    }
  }, []);

  useEffect(() => {
    if (paused) document.documentElement.dataset.clouds = PAUSED;
    else delete document.documentElement.dataset.clouds;
  }, [paused]);

  const toggle = () => {
    const next = !paused;
    setPaused(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, PAUSED);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // See above.
    }
  };

  return (
    <button type="button" onClick={toggle} className="underline cursor-pointer motion-reduce:hidden">
      {paused ? "Let the clouds drift" : "Pause the clouds"}
    </button>
  );
}
