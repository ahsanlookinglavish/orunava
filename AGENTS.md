<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Each visual layer of a page is its own component under `src/components/<page>/` (home: glass canvas, orbit lines, logo). Why: animations are developed layer by layer.
- Site-wide chrome lives in `src/components/layout/` and is mounted in `__root.tsx`. Why: every future page shares it.
- Cursor-responsive effects read `--px` / `--py` (CSS, via the `parallax-layer` utility) or the ref returned by `usePointerParallax`; never add another pointer listener. Why: one eased rAF loop for the page.
- Glass materials are the `glass-*` utilities in `src/styles.css`; do not restyle glass inline in components. Why: one material definition keeps surfaces consistent.
- Navigation items are declared in `src/lib/site.ts`. An item gets a destination only once its route file exists. Why: no links to pages that are not built.
- The logo is the CDN asset pointer in `src/assets/`; never replace it with text, SVG or a redrawn version. Why: brand identity must stay original.
- The home background is generated glass artwork (wide and tall asset pointers) animated in a WebGL shader; glass beads are drawn in that shader so they refract it, not as DOM elements. The same artwork sits under the canvas as an `<img>` fallback. Why: real refraction, and a complete page without WebGL.
- WebGL canvases cap device pixel ratio at 1.5 and draw a single frame for reduced motion. Why: smooth performance on every device.
