import type { CSSProperties } from "react";

import logo from "@/assets/orunava-logo.png.asset.json";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

/**
 * The original ORUNAVA mark at the exact centre of the stage. The tagline is
 * positioned out of flow so it never shifts the logo off centre.
 */
export function LogoStage() {
  return (
    <div className="absolute inset-0 z-20 grid place-items-center px-6">
      <div className="parallax-layer relative" style={{ "--depth": -7 } as CSSProperties}>
        <div
          aria-hidden
          className="logo-halo absolute left-1/2 top-1/2 -z-10 h-[210%] w-[150%] -translate-x-1/2 -translate-y-1/2"
        />
        <h1 className="animate-logo-form">
          <img
            src={logo.url}
            alt={SITE_NAME}
            width={1653}
            height={596}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            className="h-auto w-[min(76vw,40rem)] select-none"
          />
        </h1>
        <p className="absolute left-1/2 top-full mt-5 flex -translate-x-1/2 animate-rise-in items-center gap-5 whitespace-nowrap font-display text-[0.62rem] uppercase tracking-[0.5em] text-foreground/85 sm:mt-8 sm:text-sm">
          <span aria-hidden className="hidden h-px w-16 bg-linear-to-r from-transparent to-foreground/45 sm:block" />
          <span className="pl-[0.5em]">{SITE_TAGLINE}</span>
          <span aria-hidden className="hidden h-px w-16 bg-linear-to-l from-transparent to-foreground/45 sm:block" />
        </p>
      </div>
    </div>
  );
}
