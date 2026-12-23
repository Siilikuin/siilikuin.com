/** How much of a video must be on screen for it to play. */
const VISIBLE_PART = 0.4;

function playWhileVisible(video: HTMLVideoElement, lessMotion: MediaQueryList) {
  let pausedByVisitor = false;
  let pausedByUs = false;

  const pause = () => {
    if (video.paused) return;
    pausedByUs = true;
    video.pause();
  };

  video.addEventListener("play", () => (pausedByVisitor = false));
  video.addEventListener("pause", () => {
    // Browsers may also pause a video in a hidden tab.
    if (!pausedByUs && !document.hidden) pausedByVisitor = true;
    pausedByUs = false;
  });

  new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) pause();
      else if (!pausedByVisitor && !lessMotion.matches) {
        // A browser may refuse, for example in low power mode. The play button is still there.
        video.play().catch(() => {});
      }
    },
    { threshold: VISIBLE_PART },
  ).observe(video);
  lessMotion.addEventListener("change", () => {
    if (lessMotion.matches) pause();
  });
}

/** Plays every video[data-autoplay] while it is on screen, unless the visitor asks for less motion or data. */
export function startVideos() {
  const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (lessMotion.matches || connection?.saveData) return;
  document
    .querySelectorAll<HTMLVideoElement>("video[data-autoplay]")
    .forEach((video) => {
      playWhileVisible(video, lessMotion);
    });
}
