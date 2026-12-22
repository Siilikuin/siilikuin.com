interface MascotProps {
  size: number;
  className?: string;
  /** Set for images that are on screen as soon as the page opens. */
  eager?: boolean;
}

/** Largest size that the small file still covers on a 3x screen. */
const SMALL_FILE_LIMIT = 40;

export default function Mascot({ size, className, eager }: MascotProps) {
  return (
    // Already sized and compressed; a static export has no image optimizer to add.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={size <= SMALL_FILE_LIMIT ? "/siili-120.webp" : "/siili-400.webp"}
      alt=""
      width={size}
      height={size}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
