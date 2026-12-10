import type { CSSProperties } from "react";

type Orb = {
  size: string;
  left: string;
  top: string;
  /** Pixels of cursor travel; larger reads as closer. */
  depth: number;
  duration: string;
  delay: string;
  className?: string;
};

const ORBS: readonly Orb[] = [
  { size: "clamp(2.25rem, 4.2vw, 3.9rem)", left: "17%", top: "20%", depth: 26, duration: "13s", delay: "-2s" },
  { size: "clamp(1.1rem, 2.1vw, 2rem)", left: "13%", top: "57%", depth: 15, duration: "11s", delay: "-6s", className: "hidden lg:block" },
  { size: "clamp(1.1rem, 2.2vw, 2.1rem)", left: "74%", top: "25%", depth: 18, duration: "15s", delay: "-4s" },
  { size: "clamp(1rem, 2vw, 1.9rem)", left: "82%", top: "55%", depth: 12, duration: "12s", delay: "-9s", className: "hidden lg:block" },
  { size: "clamp(3rem, 6.2vw, 5.6rem)", left: "84%", top: "74%", depth: 34, duration: "17s", delay: "-1s" },
];

const custom = (vars: Record<string, string | number>) => vars as CSSProperties;

/** Dimensional glass forms that drift slowly and answer the cursor. */
export function GlassOrbs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <div
        className="parallax-layer absolute -right-[16vmax] -top-[20vmax] size-[48vmax]"
        style={custom({ "--depth": 10 })}
      >
        <div className="glass-lens size-full animate-lens-morph" />
      </div>
      <div
        className="parallax-layer absolute -bottom-[26vmax] -left-[18vmax] size-[56vmax]"
        style={custom({ "--depth": 14 })}
      >
        <div className="glass-lens size-full animate-lens-morph [animation-delay:-19s] [animation-direction:alternate-reverse]" />
      </div>

      {ORBS.map((orb) => (
        <div
          key={`${orb.left}-${orb.top}`}
          className={`parallax-layer absolute ${orb.className ?? ""}`}
          style={custom({ left: orb.left, top: orb.top, "--depth": orb.depth })}
        >
          <div
            className="glass-orb animate-orb-float"
            style={custom({
              width: orb.size,
              height: orb.size,
              fontSize: orb.size,
              animationDuration: orb.duration,
              animationDelay: orb.delay,
            })}
          />
        </div>
      ))}
    </div>
  );
}
