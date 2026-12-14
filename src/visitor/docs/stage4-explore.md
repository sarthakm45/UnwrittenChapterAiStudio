# Stage 4 — Explore visual prototype

> **Status note after Stage 4b.** Explore v2 is now the default review build at
> `?explore=preview`; this Stage 4 prototype remains reachable at
> `?explore=legacy` and is retained as the WebGL fallback. See
> [`stage4b-explore-redesign.md`](./stage4b-explore-redesign.md) for the new
> room, its measured checks and its known limitations. Everything below is the
> Stage 4 record as delivered and should be read in that context.

Status: **working prototype, awaiting review.** Independent of Claude's Admin
Studio. Not integrated with the Photo Wall contract and not claimed as final.

Open it in the harness:

```
http://localhost:5180/src/visitor/dev/?explore=preview
```

The query is a development-only bypass and is compiled out of production. In
normal play Explore still opens only after five completed Story chapters; the
harness Settings shortcut “Mark chapters 1–5 complete” exercises that real gate.

## What this is

A dark, handcrafted memory room built with CSS perspective rather than WebGL.
It takes the two approved reference directions as **composition ideas only**:

- a central photograph treated as the visual focus, surrounded by atmospheric
  depth, in the spirit of an art-museum presentation;
- layered, slightly tilted photographs at different depths, some pinned to a
  physical wall and some floating freely, in the spirit of a Heyday wall.

Nothing from either reference was copied. Seven generated development plates,
unpeopled and uncaptioned, stand in for photographs.

## Environment

- A deep charcoal / smoke / amber room with a warm plaster memory wall.
- Distant architectural back wall and two receding side planes.
- Foreground, middle-ground and background plates with different scale,
  rotation and depth.
- A physical wall group with a canvas surface, hanging line, tape, two pinned
  plates and a paper label.
- Slow breathing light, a drifting haze, a vignette and a small floor gradient.
- No particles, no glass cards, no glowing panels, no 3D engine dependency.
- The persistent chrome turns dark while Explore is open; the other worlds are
  untouched.

## Camera and navigation

- Wheel/trackpad scroll drives one scalar, `progress` (0–1), with a damped
  follow so the camera never jumps. Scrolling back reverses the move.
- The world is translated along Z by up to 640 px, plus a small pointer-led
  rotate/translate parallax.
- Touch: vertical swipes move the same camera; `touch-action: none` and
  `preventDefault` keep the page still. Tap selects a plate.
- Keyboard: ↑/↓ and PageUp/PageDown move continuously; ←/→ step between plate
  stations; Home/End go to the ends; Tab reaches every plate and rail control;
  Enter opens a plate.
- The rail jumps to any plate station and exposes the current station to
  assistive technology.
- Reduced motion sets the camera follow to instant, removes parallax and stops
  ambient/cat animation.

## Selected plate

Selecting a plate opens an inspection dialog over a dimmed room:

- the photograph is shown with `object-fit: contain`, at the largest readable
  size that fits the viewport;
- the title is only “Plate 06” / “Development plate 06” — no invented name,
  date, place or person;
- a visible badge says “Mock · not a real memory”, and the note explains why no
  caption exists;
- previous/next move between plates; Escape or “Return to the room” closes;
- focus moves to Close, the background is `inert`, Tab is trapped in the dialog,
  and focus returns to the exact plate button on close.
- Escape is captured before the world controller, so closing a plate can never
  navigate back to the Atrium.

## Characters and cat

- **SS and SM**: no approved character art exists in this repository, so there
  are two lit architectural niches with their initials and “presence · art
  pending”. They are labelled placeholders, not portraits, avatars or dialogue.
  The prototype footnote repeats that the art is pending.
- **Cat**: a hand-drawn ginger-cat placeholder rests near the right edge with a
  breathing body and a slow tail. It does not roam, speak or block a photograph.
  Full walk / follow / play / lead behaviour waits for an approved cat asset and
  rig.
- Si's existing rig, Story, Chapter 01 and all character systems are untouched.

## Data boundary

`explore/mockWall.ts` is a separate mock provider. The renderer does not read
Admin, a network or production storage.

Expected visitor-side fields in this prototype (proposal only):

| Field | Meaning |
|---|---|
| `id` | stable plate id |
| `assetId` | opaque media-library asset reference |
| `src` | resolved display asset URL for this preview |
| `alt` | honest visual description / approved alternative text |
| `width`, `height` | intrinsic dimensions for layout |
| `depth` | `foreground` \| `middle` \| `background` |
| `placement` | `floating` \| `wall` |
| `frame` | `paper` \| `slate` \| `bare` |
| `at` | camera station 0–1 |
| `transform` | desktop x/y/z, rotation, scale |
| `compact` | compact-screen x/y/z, rotation, scale |

`MOCK_EXPLORE_WALL` carries `kind: "mock"`, `revision: "development-1"` and a
field list. A future adapter can map a **published** wall bundle into this shape
without changing the renderer. No mock data is added to the production seed.

## Performance and fallback

- Only the six plates needed for the opening composition mount an `<img>`; the
  far curtain stays deferred until the camera moves or the plate is selected.
  Images use `loading="lazy"`, `decoding="async"` and no layout shift.
- No new dependencies. CSS 3D and `framer-motion` (already present) are the only
  rendering tools.
- Lite mode: manual toggle in the top-right, also auto-enabled for
  `deviceMemory ≤ 2` or `prefers-reduced-data`. It removes side planes, floor,
  door glow, ambient animation and the cat, drops image filters and reduces
  shadows. Camera, plates, selection and keyboard navigation keep working.
- Reduced motion is honoured through the existing Settings and the media query.
- Mobile never overflows horizontally; the selected panel fits inside the
  viewport at 390 × 844 and scrolls internally if needed.
- Compact composition repositions every plate through `compact` transforms and
  turns the physical wall into floating plates, so the room does not collapse
  into a single cropped image.

## Verification

```
npx tsc --noEmit                       exit 0
npm run build                          1,298,788 B · 731.15 kB gzip
dist/index.html sha256                 c90bf59…c6ecc928a (identical to Stage 1)
visitor markers                        0
```

Stage 4 suite (`/tmp/shot/stage4.mjs`, desktop 1440×900 and mobile 390×844):

```
READY PASS · HEADING PASS · PLATES 7 PASS · INITIAL_IMAGES >=5 PASS
DESKTOP_OVERFLOW 0 · MOBILE_OVERFLOW 0
PARALLAX PASS
SELECTED_ROLE dialog · SELECTED_FOCUS close · BACKGROUND_INERT true
ESCAPE_CLOSES PASS · FOCUS_RETURNS to dev-plate-06
RM_SETTING PASS · REDUCED_ATTR true
WHEEL_FORWARD 58% · WHEEL_REVERSE 58% -> 0%
KEYBOARD_END 100% · KEYBOARD_HOME 0%
LAZY_FAR_PLATE PASS · RAIL_JUMP 40%
LITE_FALLBACK {lite:true, sidewall:none, cat:none}
MOBILE_COMPACT true · MOBILE_SWIPE 0% -> 47% · MOBILE_NO_PAGE_SCROLL true
MOBILE_TAP_SELECT Plate 06 · MOBILE_PANEL_FITS 641/844
NO_CONSOLE_ERRORS
```

Because the headless compositor in this environment advances rAF very slowly,
the camera assertions after reduced motion use its instant-follow path; the
normal wheel path is still asserted to move forward and reverse. Real-device
frame rate was not measured.

Stage 1 and Stage 2 suites were re-run against this tip and every assertion
matched the approved baseline, including the sealed Explore state. Production
CSS remains byte-identical, so no visitor code is reachable from `App.tsx`.

## Screenshots

`src/visitor/dev/screenshots/`

- `stage4-explore-desktop.jpg`
- `stage4-explore-moved-desktop.jpg`
- `stage4-explore-selected-desktop.jpg`
- `stage4-explore-lite-desktop.jpg`
- `stage4-explore-mobile.jpg`
- `stage4-explore-mobile-selected.jpg`

## Files

New under `src/visitor/explore/`:

- `ExploreWorld.tsx`, `ExploreEntry.tsx`
- `useExploreCamera.ts`
- `MemoryPrint.tsx`, `SelectedPlate.tsx`
- `CatPresence.tsx`, `CharacterNiche.tsx`
- `mockWall.ts`, `explore.css`
- `images.d.ts`, `env.d.ts`
- `mock/plate-01.jpg` … `plate-07.jpg`

Modified:

- `navigation/WorldHost.tsx` — Explore gate routes to the prototype only when
  unlocked or in the dev preview.
- `navigation/worlds.ts` — Explore announcement no longer claims it is sealed.
- `dev/main.tsx` — dev-only `?explore=preview` entry.
- `README.md` — stage status and file map.
- new screenshots and this report.

No file outside `src/visitor/` changed. No Admin file, package dependency,
AppContext, Chapter scene, Si rig, Story timing or Settings storage was touched.

## Integration requirements for the final Photo Wall contract

The renderer is ready to swap its provider, but integration needs the contract
to resolve these items with Claude before Stage 5:

1. **Published-only input.** The visitor must receive a published wall bundle
   revision, never draft placements or unpublished media assets.
2. **Stable IDs.** Wall, placement and asset IDs must be stable across
   revisions, with a revision identifier for cache invalidation.
3. **Asset delivery.** A display variant URL or storage key per placement,
   with intrinsic width/height and an approved alt/description. No private
   originals, EXIF or signed URLs that expire while a visitor is in the room.
4. **Coordinates.** Normalised placement positions and a documented stage
   coordinate system, or an agreed preset set. The renderer currently owns a
   z-depth composition; the contract must say whether Admin supplies x/y/z or
   chooses a named layout.
5. **Responsive rules.** An explicit compact override per placement (or a
   documented rule) so Admin-authored walls do not collapse on phones. The
   prototype uses `compact` transforms today.
6. **Enums and defaults.** Agreed values for depth, frame style, fit/crop and
   wall vs floating placement. Unknown values must degrade safely.
7. **Mode compatibility.** How Anime and Scrapbook walls differ, and whether
   mode lives on the wall or the placement.
8. **Preview and publication.** A preview token or non-public draft view for
   Admin, plus a visitor endpoint that serves only the latest published
   revision. No publishing UI or production write path is part of this work.
9. **Empty and failed states.** A contract-defined empty wall, missing asset and
   failed revision response. The room must never half-render.
10. **Ownership.** Claude owns the Admin model and publishing workflow; Arena
    owns the visitor adapter and renderer. The contract is not final until both
    sides agree and the open questions in `photo-wall-contract.md` are closed.

Until then this is explicitly a mock-room prototype, not a working Photo Wall
integration.

## Limitations

1. The cat is an idle placeholder; full roaming/follow/play behaviour needs an
   approved asset and rig.
2. SS and SM have environmental niches only; no approved character art exists.
3. All seven plates are generated mock imagery. No real memory, caption, date,
   place or person is represented.
4. The selected state is an inspection overlay, not a continuous camera flight
   into the photograph. It dims the room and returns focus on close.
5. Compact screens drop the physical wall group and use floating plates.
6. CSS 3D is cheaper than a renderer library but still uses compositing; Lite
   mode is the deliberate escape hatch. Performance was not measured on a
   physical Android device.
7. Headless rAF in this environment is slow, so smoothness was judged from
   screenshots and state assertions, not a real 60 fps timing trace.
8. Photo Wall integration is not started and must not be described as working.
