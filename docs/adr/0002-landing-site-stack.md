# ADR 0002: Landing site stack

Date: 2026-12-16
Status: accepted

## Context

Argos needs a landing site that explains one idea fast: you sleep, agents work,
you wake to a report. It should feel like night, with an eye, a moon and stars,
and it should still be fast and readable for someone on a slow phone or with
motion turned off.

The content is almost entirely static. The motion is the part that needs code.

## Decision

- **Astro 5, static output.** Pages are built to plain HTML and CSS. No server
  is needed, and it deploys to any static host.
- **React Three Fiber islands.** The 3D scene (the eye, the moon, the star
  field) is one React island, loaded with a client directive so it ships no
  JavaScript until it is needed.
- **GSAP** for timelines and scroll-driven sequences.
- **Lenis** for smooth scrolling, driven from the same animation loop as GSAP
  so the two never fight.

Everything outside the islands is Astro components with no client JavaScript.

## Why not Next.js

- The site has no server logic, no auth and no data fetching. Next.js would add
  a runtime and a React tree for pages that are mostly text.
- Astro sends zero JavaScript by default, so the parts that are only text cost
  nothing. A React app hydrates the whole page.
- Astro still lets us use React where it earns its place, in the 3D island.

## Why not vanilla Three.js

- The scene has state: scroll position, reduced-motion preference, a loaded or
  failed WebGL context. R3F lets us express that as components and hooks
  instead of hand-written setup and teardown.
- Disposing of geometries, materials and renderers by hand is easy to get wrong.
  R3F does it as components unmount.
- The cost is React in one island. We accept it, because it stays out of the
  rest of the page.

## Fallbacks

The page must be complete without the 3D scene.

- **Reduced motion.** If `prefers-reduced-motion: reduce` is set, Lenis is not
  started, GSAP scroll scrubs and loops are skipped, and the scene renders one
  still frame or is replaced by the static mark. Content appears in place with
  no entrance animation.
- **No WebGL.** The island checks for a working WebGL context before mounting.
  If there is none, or the context is lost, it renders the static fallback:
  `brand/mark.svg` on the night gradient, with the same layout and text.
- **No JavaScript.** All copy, links and install commands are in the HTML. The
  fallback image is plain markup.

## Consequences

- The site depends on React, `three`, `@react-three/fiber`, `gsap` and `lenis`.
  Dependabot watches them in `site/`.
- Anyone changing the scene must test three states: normal, reduced motion and
  WebGL disabled.
- The site is built by CI on every pull request, so a broken build blocks merge.

## 2026-12-17 security update

The site now uses Astro 7 with the matching React integration. The static
deployment model stays the same. The previous Astro release had known
security advisories. Run `pnpm audit`, `pnpm check` and `SITE_BASE=/argos pnpm build`
from `site/` when updating the dependencies.
