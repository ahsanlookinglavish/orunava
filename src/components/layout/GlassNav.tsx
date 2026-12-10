import { Link } from "@tanstack/react-router";
import { Grip, X } from "lucide-react";
import { useEffect, useState } from "react";

import { NAV_ITEMS, SITE_NAME } from "@/lib/site";

type Glint = { left: number; width: number };

/** Floating liquid-glass navigation with a highlight that glides between items. */
export function GlassNav() {
  const [active, setActive] = useState<number | null>(null);
  const [glint, setGlint] = useState<Glint>({ left: 0, width: 0 });
  // Glide only between items; on first entry the highlight fades in in place.
  const [glide, setGlide] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const moveTo = (index: number, el: HTMLElement) => {
    const item = el.parentElement;
    if (!item) return;
    setGlide(active !== null);
    setGlint({ left: item.offsetLeft, width: item.offsetWidth });
    setActive(index);
  };

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex animate-nav-in justify-center px-3 sm:top-6 sm:px-6">
      <div className="relative w-full max-w-6xl">
        <nav
          aria-label="Primary"
          className="glass-panel grid h-16 grid-cols-[1fr_auto_1fr] items-center rounded-full pl-7 pr-3 sm:pl-10 lg:pr-10"
        >
          <Link
            to="/"
            className="justify-self-start rounded-full font-display text-[1.6rem] leading-none tracking-[0.03em] text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
          >
            {SITE_NAME}
          </Link>

          <ul
            className="relative hidden items-center lg:flex"
            onPointerLeave={() => setActive(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setActive(null);
            }}
          >
            <li
              role="presentation"
              aria-hidden
              data-testid="nav-glint"
              className="glass-glint pointer-events-none absolute inset-y-0 left-0 rounded-full"
              style={{
                width: glint.width,
                transform: `translate3d(${glint.left}px, 0, 0)`,
                opacity: active === null ? 0 : 1,
                transition: glide
                  ? "transform 520ms var(--ease-fluid), width 520ms var(--ease-fluid), opacity 320ms ease"
                  : "opacity 320ms ease",
              }}
            />
            {NAV_ITEMS.map((item, index) => (
              <li key={item.label}>
                <button
                  type="button"
                  onPointerEnter={(e) => moveTo(index, e.currentTarget)}
                  onFocus={(e) => moveTo(index, e.currentTarget)}
                  className="relative z-10 h-10 cursor-pointer rounded-full px-5 text-[0.92rem] font-medium tracking-[0.01em] text-foreground/75 outline-hidden transition-colors duration-300 hover:text-foreground focus-visible:text-foreground xl:px-6"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="primary-menu"
            onClick={() => setOpen((v) => !v)}
            className="glass-glint col-start-3 grid size-10 cursor-pointer place-items-center justify-self-end rounded-full text-foreground outline-hidden transition-transform duration-300 focus-visible:ring-2 focus-visible:ring-ring active:scale-95 lg:hidden"
          >
            {open ? <X className="size-4" /> : <Grip className="size-4" />}
          </button>
        </nav>

        {open && (
          <div
            id="primary-menu"
            className="glass-panel-dense absolute inset-x-0 top-full mt-3 origin-top animate-menu-in rounded-[2rem] p-3 lg:hidden"
          >
            <ul className="grid gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="w-full cursor-pointer rounded-full px-5 py-3.5 text-left font-display text-xl tracking-[0.02em] text-foreground/85 outline-hidden transition-colors duration-300 hover:bg-pearl/60 hover:text-foreground focus-visible:bg-pearl/60"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
