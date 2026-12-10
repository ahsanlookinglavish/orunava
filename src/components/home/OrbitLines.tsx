import type { CSSProperties } from "react";

/** Hairline arcs of light that turn slowly around the logo, giving it a space to sit in. */
export function OrbitLines() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
      <div className="parallax-layer" style={{ "--depth": 9 } as CSSProperties}>
        <svg
          viewBox="0 0 1000 1000"
          fill="none"
          className="size-[min(150vmin,82rem)] overflow-visible"
        >
          <defs>
            <linearGradient id="orbit-light" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: "var(--pearl)", stopOpacity: 0 }} />
              <stop offset="0.35" style={{ stopColor: "var(--pearl)", stopOpacity: 0.95 }} />
              <stop offset="0.6" style={{ stopColor: "var(--ice)", stopOpacity: 0.55 }} />
              <stop offset="1" style={{ stopColor: "var(--lavender)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <g className="origin-center animate-orbit">
            <ellipse cx="500" cy="500" rx="468" ry="262" transform="rotate(-16 500 500)" stroke="url(#orbit-light)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
          </g>
          <g className="origin-center animate-orbit [animation-direction:reverse] [animation-duration:260s]">
            <ellipse cx="500" cy="500" rx="405" ry="318" transform="rotate(28 500 500)" stroke="url(#orbit-light)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
      </div>
    </div>
  );
}
