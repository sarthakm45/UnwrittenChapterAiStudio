# Visitor experience (`src/visitor`)

Arena AI owns everything in this folder. Claude owns `src/admin/`. The visitor
never imports `src/admin/**` and currently imports nothing from `AppContext`.

## Stage status

| Stage | Scope | Status |
|---|---|---|
| 0 | Harness, WorldController, Atrium foundation, editorial system | approved |
| 1 | Story / Chapter / Si / Settings worlds, legacy port adapter | complete, awaiting review — see `docs/stage1-parity.md` |
| 2 | Editorial design system across worlds | complete, awaiting review — see `docs/stage2-editorial-system.md` |
| 3 | Scrapbook: “Our Memories, Still Here” | not started |
| 4 | Explore: 3D memory room, camera, plates, cat/SS/SM placeholders | prototype complete, awaiting review — see `docs/stage4-explore.md` |
| 5 | Content contract gate, full ending, unreachable page | not started |
| Gate | Shared `App.tsx` / `AppContext.tsx` integration | blocked on reconciliation |

Run the harness:

```bash
npx vite --config src/visitor/dev/vite.visitor.config.ts
# open http://localhost:5180/src/visitor/dev/
# Explore prototype: ?explore=preview
npx tsc --noEmit
npm run build
```

`?explore=preview` is a harness-only bypass compiled out of production. In
normal play, Explore still opens only after five completed Story chapters.

## Boundaries

- **State** arrives through `VisitorPorts` (`integration/ports.ts`). No world
  imports `AppContext`. The harness supplies `MockVisitorPorts`; the integration
  gate supplies a legacy adapter mapping the same fields.
- **Audio** is the existing engine, imported read-only and started only from a
  user gesture (`integration/audioPort.ts`). Settings, volumes and reduced
  motion keep their current behaviour.
- **Content** enters only through `content/adapter.ts`. `schema.ts` is a
  proposal; `mapping.ts` documents the translation and `raw` preserves anything
  unrecognised. The contract is compared with Claude's model at Stage 5.
- **Characters**: Si uses the existing handcrafted `SiCharacter` rig. SS and SM
  stay `pending` until approved anime artwork is supplied; silhouettes are
  development-only inside Explore and can never be the final representation.
- **Closed state**: production has no reset. Only the harness exposes a reset,
  and it clears harness keys only. Real invitation invalidation and session
  enforcement are backend work, out of scope here.

## File map

- `VisitorRoot.tsx` — mount point; providers, chrome, world host, first-gesture
  audio unlock after a refresh.
- `navigation/` — world registry, controller, transitions, host.
- `worlds/` — Atrium, Story index, Chapter world, Si's room, Settings, and the
  preparation/placeholder worlds.
- `chapter/` — the Chapter 01 film: scene clock and chrome, built on the existing
  `src/chapter/scenes.tsx` and primitives.
- `chrome/` — persistent header (four worlds, sound, edition switch) and Si's
  in-world presence.
- `design/` — tokens, plain-CSS editorial base, editorial primitives
  (`WorldPage`, `PageHeader`, `Section`, `PullQuote`, `DraftNote`, `Folio`) and
  world CSS.
- `content/` — proposal schema, seed, mapping, adapter; `si.ts` holds Si's
  approved scripted lines.
- `explore/` — the Stage 4 CSS-3D memory room: camera, plates, mock provider,
  selected-plate inspection, cat and SS/SM placeholders, its own CSS.
- `integration/` — ports contract, mock ports, guarded audio port.
- `dev/` — standalone harness (own Vite config, own HTML entry, screenshots).
- `docs/` — Stage 1 parity, Stage 2 editorial and Stage 4 Explore reports, the
  proposed Photo Wall contract (+ example JSON, pending Claude review), content
  proposal, character rig handoff and integration gate checklist.
