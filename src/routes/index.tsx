import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";

import { AmbientCanvas } from "@/components/home/AmbientCanvas";
import { OrbitLines } from "@/components/home/OrbitLines";
import { LogoStage } from "@/components/home/LogoStage";
import { usePointerParallax } from "@/hooks/use-pointer-parallax";
import { SITE_DESCRIPTION } from "@/lib/site";

const TITLE = "ORUNAVA — A World of Possibilities";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Layers, back to front: living glass field with refracting beads, orbit lines, the logo.
function Index() {
  const stageRef = useRef<HTMLElement>(null);
  const pointer = usePointerParallax(stageRef);

  return (
    <main
      ref={stageRef}
      className="relative isolate h-dvh min-h-[34rem] overflow-hidden bg-background"
    >
      <AmbientCanvas pointer={pointer} />
      <OrbitLines />
      <LogoStage />
    </main>
  );
}
