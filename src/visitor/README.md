# Visitor experience (`src/visitor`)

Arena AI owns everything in this folder. Claude owns `src/admin/`. The visitor
never imports `src/admin/**` and currently imports nothing from `AppContext`.

## Stage status

| Stage | Scope | Status |
|---|---|---|
| 0 | Harness, WorldController, Atrium foundation, editorial system | complete, awaiting review |
| 1 | Story / Chapter / Si / Settings worlds, legacy port adapter | not started |
| 2 | Editorial system completed across worlds | not started |
| 3 | Scrapbook: “Our Memories, Still Here” | not started |
| 4 | Explore: 3D memory world, cat, SS/SM presence | not started |
| 5 | Content contract gate, full ending, unreachable page | not started |
| Gate | Shared `App.tsx` / `AppContext.tsx` integration | blocked on reconciliation |

Run the harness:

```bash
npx vite --config src/visitor/dev/vite.visitor.config.ts
npx tsc --noEmit
npm run build
```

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

- `VisitorRoot.tsx` — mount point; providers, chrome, world host.
- `navigation/` — world registry, controller, transitions, host.
- `worlds/` — Atrium and preparation worlds.
- `chrome/` — persistent header: four worlds, sound, edition switch.
- `design/` — tokens, plain-CSS editorial base, small primitives.
- `content/` — proposal schema, seed, mapping, adapter.
- `integration/` — ports contract, mock ports, guarded audio port.
- `dev/` — standalone harness (own Vite config, own HTML entry).
- `docs/` — content proposal, character rig handoff, integration gate checklist.
