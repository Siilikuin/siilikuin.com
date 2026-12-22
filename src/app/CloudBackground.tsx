import "./clouds.css";

/**
 * Clouds drifting behind the page.
 *
 * Rendered to static HTML at build time and animated by CSS alone, using only
 * `transform`, so the compositor moves them without any JavaScript, layout or
 * repainting. The cost that remains is the area drawn per frame, which is why
 * phones get fewer and smaller clouds (see clouds.css).
 */

/** Outlines in a 100 x 100 box, stretched to each cloud's own size. */
const SHAPES = {
  tapered: "M5 80Q2 50 13 35Q20 10 33 30Q47 5 60 35Q73 15 87 40Q97 30 95 80Z",
  soft: "M3 85Q2 55 12 25Q18 5 32 20Q45 8 58 28Q72 10 85 32Q96 45 97 85Z",
  peaks:
    "M6 80Q3 45 8 25Q12 15 18 22Q24 8 32 18Q38 12 45 20Q52 5 60 15Q68 10 75 22Q82 8 88 25Q95 40 94 80Z",
  cumulus: "M8 82Q5 50 15 32Q22 18 35 28Q45 15 58 30Q70 20 82 35Q92 45 92 82Z",
  lopsided: "M2 78Q1 60 6 40Q10 25 20 32Q30 20 42 35Q55 10 70 25Q85 18 96 78Z",
  wave: "M3 80Q2 48 15 35Q30 25 45 32Q60 28 75 35Q90 42 97 80Z",
} as const;

interface Cloud {
  shape: keyof typeof SHAPES;
  color: string;
  /** Desktop size in px. */
  width: number;
  height: number;
  /** Distance from the top of the screen, in %. */
  top: number;
  opacity: number;
  /** Seconds to cross the screen. */
  duration: number;
  /** How far across the cloud starts, from 0 to 1. */
  start: number;
  toLeft?: boolean;
}

/** The first six are the ones that phones show, so they cover the whole height. */
const CLOUDS: Cloud[] = [
  { shape: "tapered", color: "text-fg-seafoam", width: 560, height: 120, top: 12, opacity: 0.12, duration: 120, start: 0.35 },
  { shape: "soft", color: "text-fg-violet", width: 480, height: 110, top: 27, opacity: 0.08, duration: 150, start: 0.6, toLeft: true },
  { shape: "peaks", color: "text-fg-gray", width: 620, height: 130, top: 43, opacity: 0.1, duration: 180, start: 0.5 },
  { shape: "cumulus", color: "text-fg-seafoam", width: 440, height: 100, top: 58, opacity: 0.1, duration: 140, start: 0.3, toLeft: true },
  { shape: "lopsided", color: "text-fg-violet", width: 520, height: 110, top: 73, opacity: 0.08, duration: 160, start: 0.65 },
  { shape: "wave", color: "text-fg-gray", width: 600, height: 120, top: 87, opacity: 0.1, duration: 130, start: 0.45, toLeft: true },
  { shape: "soft", color: "text-fg-gray", width: 660, height: 140, top: 19, opacity: 0.08, duration: 170, start: 0.8 },
  { shape: "wave", color: "text-fg-seafoam", width: 500, height: 90, top: 35, opacity: 0.08, duration: 145, start: 0.15, toLeft: true },
  { shape: "cumulus", color: "text-fg-violet", width: 580, height: 130, top: 51, opacity: 0.06, duration: 190, start: 0.9 },
  { shape: "tapered", color: "text-fg-gray", width: 460, height: 100, top: 66, opacity: 0.08, duration: 135, start: 0.8, toLeft: true },
  { shape: "peaks", color: "text-fg-seafoam", width: 640, height: 120, top: 80, opacity: 0.08, duration: 165, start: 0.1 },
];

export default function CloudBackground() {
  return (
    <div className="cloud-container" aria-hidden="true">
      {CLOUDS.map((cloud, index) => (
        <svg
          key={index}
          className={`cloud ${cloud.color}${cloud.toLeft ? " cloud-to-left" : ""}`}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={
            {
              "--w": `${cloud.width}px`,
              "--h": `${cloud.height}px`,
              "--start": cloud.start,
              "--duration": `${cloud.duration}s`,
              top: `${cloud.top}%`,
              opacity: cloud.opacity,
            } as React.CSSProperties
          }
        >
          <path d={SHAPES[cloud.shape]} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}
