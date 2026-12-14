# Our Unwritten Chapter

A narrative visitor experience: Story, a 3D Explore room, Si, Settings and a
Scrapbook edition, sharing one persistent editorial chrome.

## Run it

```bash
npm install
npm run dev
```

The production app is a single-file Vite build (`npm run build`). The visitor
prototype lives in `src/visitor/`; it is deliberately not mounted from
`src/App.tsx`, so the production bundle contains no visitor or Explore code.

## Visitor harness

```bash
npm run dev -- --config src/visitor/dev/vite.visitor.config.ts
```

Then open `http://localhost:5180/src/visitor/dev/`.

The harness starts with the five-chapter gate sealed. Open Settings and use
“Mark chapters 1–5 complete”, or use the development Explore switch below.

## Explore v2

Explore is a walkable three.js room: a long memory wall with six physical
mounts, a sunlit stone corridor, a nocturne mode and a skylit side chamber.

- `?explore=preview` — open Explore directly (development only)
- `?explore=legacy` — open the Stage 4 prototype fallback (development only)
- `&quality=full` — force the full-quality path for screenshots and QA

Controls: wheel/drag/swipe to walk, click or tap a photograph, `1`–`6` to select,
`←`/`→` to step between stations, `Esc` to step back. Daylight/Nocturne and Lite
live in the room's top-right tools. A WebGL-unavailable fallback lists the plates
and offers the Stage 4 prototype.

Build and review notes:

- [`src/visitor/docs/stage4b-explore-redesign.md`](src/visitor/docs/stage4b-explore-redesign.md)
- [`src/visitor/docs/stage4-explore.md`](src/visitor/docs/stage4-explore.md)

## Notes on content

The six Explore v2 images are procedural light studies, not photographs. The
development wall is mock content: no real memory, person, place, date or caption
is invented. Stage 4's generated plates remain only in the legacy fallback.
