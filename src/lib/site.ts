export const SITE_NAME = "ORUNAVA";
export const SITE_TAGLINE = "A world of possibilities.";
export const SITE_DESCRIPTION =
  "ORUNAVA is a youth-oriented organization. A world of possibilities.";

export type NavItem = {
  label: string;
};

/**
 * Primary navigation. These pages are not built yet, so items carry no
 * destination. When a page's route file exists, give its item a `to` and
 * render it with <Link> in GlassNav.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: "About" },
  { label: "Ecosystem" },
  { label: "Experiences" },
  { label: "Archive" },
  { label: "People" },
  { label: "Join Us" },
];
