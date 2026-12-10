import { useEffect, useRef, type RefObject } from "react";

export type PointerField = { x: number; y: number };

/**
 * Tracks the cursor as an eased -1..1 field. Writes it to `--px` / `--py` on
 * the given element (read by the `parallax-layer` utility) and returns it as a
 * ref for canvas code. One rAF loop, idle when the cursor rests.
 */
export function usePointerParallax<T extends HTMLElement>(
  ref: RefObject<T | null>,
): RefObject<PointerField> {
  const field = useRef<PointerField>({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = { x: 0, y: 0 };
    let frame = 0;

    const tick = () => {
      const f = field.current;
      f.x += (target.x - f.x) * 0.06;
      f.y += (target.y - f.y) * 0.06;
      el.style.setProperty("--px", f.x.toFixed(4));
      el.style.setProperty("--py", f.y.toFixed(4));
      const settled = Math.abs(target.x - f.x) < 0.0005 && Math.abs(target.y - f.y) < 0.0005;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);

  return field;
}
