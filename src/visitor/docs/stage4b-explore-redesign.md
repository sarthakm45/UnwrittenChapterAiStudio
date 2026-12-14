# Stage 4b — Explore v2, a walkable memory room

Status: **ready for visual review, not for content sign-off.** This is a redesign
of the Explore world in the visitor prototype. It is independent of Claude's
Admin Studio and is not yet wired to a published Photo Wall contract.

Open the review build:

```
http://localhost:5180/src/visitor/dev/?explore=preview
```

Add `&quality=full` only when you want the full-quality path regardless of the
machine (useful for screenshots). Add `?explore=legacy` to open the Stage 4
prototype instead. These query switches are development-only and are compiled
out of production.

> **Why this exists.** Stage 4 proved the written direction but was a CSS
> parallax wall: photographs drifted in a dark field and selection opened a
> modal dialog. The brief for this round was a genuinely walkable, physical,
> cinematic room. Explore v2 is that room, built with three.js, while keeping the
> existing chrome, tokens, world controller, content boundary and Stage 4
> fallback.

## 1. What changed, in one paragraph

Explore is now one continuous room you move through: a seven-metre-wide,
thirty-two-metre-long private gallery with a long memory wall, arched bays with
brass pendants and real props, a terracotta runner, dark-stone baseboards, a
brass picture rail with visible hang wires and hooded picture lights, a stone
bench, a small side chamber with its own skylight, and a low-poly ginger cat that
wanders, sits and plays with a brass ball. Six development plates are mounted in
five different ways — high on the wall, low on the wall, on a freestanding oak
frame, suspended from the ceiling, and on an alcove shelf. Selection is not a
dialog: the camera steps into a three-quarter view of the print and a paper
caption card sits beside it, leaving the photograph and the room visible. A
daylight theme and a nocturne theme change the architecture's light, materials
and practicals, not merely a background colour.

## 2. Visual rationale

### The room comes first

The camera is a person, not a viewport: eye height 1.64 m, a quiet walk bob,
pointer parallax of a few centimetres, and a wheel/drag/swipe travel scalar. The
corridor has real depth cues in every direction — floor slab joints, a runner
with a woven border, baseboards, pilasters, a coffered ceiling with hanging
globes, a tall arched window with a brass frame, and a lit side chamber. Nothing
important floats in a void.

The room is deliberately asymmetric. The memory wall is at −3.5 m on the left;
the right wall has a run of deep arched niches with shelves, stone vessels and
plaster objects. The freestanding plate sits near the centre at station 0.46, so
the opening view has a foreground wall, a middle object and a distant window at
once. This is the difference between a 3D corridor and a composition.

### Photographs behave like objects

Every plate is built from parts rather than drawn as a rectangle:

- an oak, brass or stone frame with a separate mat, glass and backing board;
- a numeral plaque under the frame;
- a hang wire or a cable from the picture rail, plus a small rose at the ceiling;
- a cast shadow and a soft wall-contact shadow behind wall-mounted frames;
- a small brass picture light with a hood, arm and warm bulb;
- collision-free hit geometry for tap/click selection.

The six placeholder images are **procedural light studies**, not photographs:
warm chiaroscuro, a blue botanical shadow, an arch of light, a horizon, a black
photogram and a pale paper study. They are deliberately uncaptioned. The card
says "Procedural light study · no caption" and "It is not a real photograph,
memory, person, place or date."

### Framing is cinematic, not a poster

The free camera uses a 46° lens (66° compact) so the long wall has compression
and depth. When a plate is selected, the camera does not zoom to a full-bleed
image. It moves to a three-quarter view: distance is solved from the frame's
height and width with margin, clamped between 4.2 m and 6.6 m, and wall plates
spend only part of that distance on the normal so the floor, ceiling and
receding wall stay in shot. The result is a roughly 210 × 410 px framed print on
a 1440 × 900 viewport with the corridor still around it. On compact screens the
approach is closer and the photograph sits above a card, never under it.

### Caption card, not modal

The card is paper stock placed next to the work. It carries only true facts:
"Development plate", "Neutral study", presentation (oak/brass/stone), mount
(wall high/low/return, freestanding, suspended, alcove), a disclaimer, and
previous/next/back controls. It is not a dialog, does not trap focus and does not
dim the room. Selecting plate IV on the right wall flips the card to the left so
it never covers the print. Escape returns to the room and no longer bubbles to
the global world controller.

### Two usable lights

**Daylight** is warm plaster, travertine, late sun through the end window, long
diagonal shadows, a pale sky and a runner that reads terracotta. **Nocturne** is
near-black limewash, a dim blue window, warm practicals, glowing niche pendants
and spotlit prints. They are not filters: the scene is rebuilt from
`SCENE_THEMES`, including materials, exposure, fog and lights. Switching while a
plate is open keeps the plate, its card and the camera focus.

### The cat

A hand-built low-poly ginger cat (no rig, no external asset) walks between
stations, sits, grooms and bats a brass ball near the mid-room bench. It is
clamped to the corridor and is never allowed through a frame. It is a character
placeholder, not a claim about Si or a memory.

## 3. Architecture

```
src/visitor/explore/
  ExploreEntry.tsx          gate, dev flags, lazy chunk boundary
  ExploreWorld.tsx          Stage 4 fallback (legacy)
  v2/
    ExploreWorldV2.tsx      React shell: chrome overlay, a11y, selection card
    mockContent.ts          six-plate view model; no real content
    scene/
      ExploreScene.ts       renderer, loop, input, resize, themes, fallback
      camera.ts             walk, parallax, drag/swipe, three-quarter focus
      room.ts               architecture, mounts, furniture, lights, cat
      cat.ts                procedural cat state machine
      textures.ts           procedural plaster/stone/runner/sky/studies
      theme.ts              daylight and nocturne art direction
    ui/                     PlateCard, PlateRail
    exploreV2.css           paper/editorial overlay only; no 3D
```

- **three.js r180**, no React Three Fiber, no extra renderer dependency.
- React owns chrome, card, rail and announcements. The canvas owns the world.
- `ExploreScene` exposes a small imperative API: `pause`, `resume`, `advance`,
  `renderNow`, `setTheme`, `setLite`, `select`, `clearSelection`, `dispose`.
- The dev harness exposes `window.__exploreV2` only in development for the QA
  scripts.
- The world is themable by rebuilding geometry + environment from a theme
  object; plates are read from `getExploreViewV2()` and never from Admin or a
  network.
- **Lazy loaded.** `ExploreEntry` imports the v2 chunk and the Stage 4 chunk on
  demand. Entering Explore is the only action that pulls three.js or the old
  plate photographs into the browser.
- **Fallback.** If WebGL is unavailable, a preflight stops before constructing
  the renderer, so the console is clean. The fallback lists the six plates and
  offers "Retry in lite mode", the Stage 4 prototype and the Atrium.

## 4. Interaction map

| Input | Result |
|---|---|
| Wheel / trackpad | walk forward/back along the room, with damping |
| Mouse drag / touch swipe | walk; a drag also cancels focus |
| Tap / click a plate | raycast selection; camera steps to a three-quarter view |
| Tap / click the room | clears focus and returns to walking |
| `←` `→` | previous/next plate station |
| `↑` `↓`, PageUp/PageDown | continuous walk |
| `Home` / `End` | ends of the room |
| `1`–`6` | select that plate |
| `Esc` | step back from the print (stops propagation) |
| Rail buttons | jump to any station |
| Card previous/next | change plate while focused |
| Daylight / Nocturne | rebuild the room in that light |
| Lite | lower DPR and remove shadows/reflection |
| Atrium | leave the world through the existing controller |

The page is locked to the viewport in Explore; mobile does not scroll the
document. The rail is the accessible index of the room because the canvas is
decorative from an assistive-technology point of view.

## 5. Content and asset provenance

- `mockContent.ts` is labelled `schemaVersion: "explore-v2-mock"`,
  `kind: "mock"`, revision `development-2`. It contains ids, numerals, stations,
  anchors, presentations, dimensions, a study index and `mock: true`.
- All six display images are drawn at runtime by `textures.ts` on canvas. No
  external photograph, URL, stock image, Soul-Sync/Soul-Memory art or rigged cat
  asset is used.
- No real caption, name, date, place or person appears anywhere in v2. Card
  copy says exactly what the object is.
- The Stage 4 fallback still contains the seven earlier generated AI plates and
  is explicitly reached only by the development `?explore=legacy` flag. The
  production build does not expose either prototype.
- **SS and SM are not depicted in v2.** No approved character art exists in this
  repository, so nothing was invented. The Stage 4 placeholder niches remain in
  the legacy build only. The cat is the sole stylised figure in v2.

## 6. Performance

Measured in this headless Linux sandbox (SwiftShader software WebGL2); treat
frame rate as a smoke test, not a device result.

- **Chunk split** (visitor harness production build, 2026-12-14):

  | chunk | raw | gzip |
  |---|---:|---:|
  | initial visitor bundle | 441.53 kB | 143.25 kB |
  | lazy Explore v2 (three.js + scene) | 579.56 kB | 150.96 kB |
  | lazy Stage 4 fallback | 19.99 kB | 6.57 kB |
  | v2 overlay CSS | 14.99 kB | 3.65 kB |

  The Stage 4 plate JPEGs are likewise deferred with the legacy chunk.
- DPR is capped: full 1.6, lite 1.0, compact 1.25. The lite canvas at 1440 ×
  900 was 1296 × 751.
- Full quality at 1440 × 900: **126 draw calls, 4,248 triangles, 201
  geometries, 23 textures** after load. Three theme round-trips did not grow
  resources (144 geometries / 19 textures / 13 programs afterwards); geometry
  and textures are disposed with each room rebuild.
- Lite removes cast shadows, the window reflection, the glass overlay and half
  the practicals, and lowers DPR. The room, all six mounts, selection, keyboard
  and touch still work.
- Adaptive path: 180 frames with an average over 42 ms automatically reduce to
  lite and announce it. `?quality=full` disables that for screenshot runs.
- The loading shader compile is deliberately done off the boot path; the loader
  hides only when the first frame is ready. In SwiftShader this took 6.7 s at
  1440 × 900 (full) and 9.1 s at 1024 × 768; on a hardware GPU it is much
  shorter.

## 7. Accessibility

Verified with axe-core 4.x (WCAG 2.0/2.1 A + AA, excluding region/landmark
checks that do not apply to the isolated harness):

```
AXE desktop (idle)       0 violations
AXE desktop (card open)  0 violations
AXE mobile 390 × 844     0 violations
```

- The section has a real heading; the canvas is `aria-hidden`; the rail is a
  labelled group with per-plate accessible names and current/open states.
- Card: `aside` with an accessible label; close button has a descriptive name;
  all actions are real buttons. Focus is visible via the shared gold
  `:focus-visible` ring.
- Status messages are announced through one polite live region:
  room ready, plate focused ("Press Escape to step back"), back in room, lite
  reduction, and errors.
- Escape both prevents default and stops propagation, so it closes the print
  without navigating to the Atrium.
- Reduced motion removes parallax, walk bob, camera roll and cat animation, and
  speeds the focus transition; the camera still moves, because removing the
  move entirely would remove the point of selection.
- **Known gap:** opening a card does not move keyboard focus into it
  automatically. The card follows the rail in DOM order and is fully reachable
  by Tab; the live region announces the selection. This is deliberate for a
  non-modal card, but it is the first thing to revisit if screen-reader testing
  asks for focus transfer.

## 8. Comparison

![Stage 4 and Explore v2 side by side](../dev/screenshots/stage4b-explore-compare.jpg)

| | Stage 4 | Explore v2 |
|---|---|---|
| Depth | CSS transform layers | real 3D geometry, camera and shadows |
| Navigation | scroll translates a plane | walk a 32 m room with wheel/drag/swipe |
| Plates | 7 floating/pinned layers | 6 real mounts, five mount types |
| Selection | modal dialog over dimmed wall | camera step + paper card beside the print |
| Light | one authored dark mood | daylight + nocturne, rebuilt scene |
| Cat | static breathing placeholder | roaming, sitting, playing low-poly cat |
| Accessibility | dialog trap, inert background | non-modal card, keyboard + live region |
| Bundle | no 3D dependency | lazy three.js chunk, 150.97 kB gzip |

## 9. Evidence

### Screenshots (`src/visitor/dev/screenshots/`)

- `stage4b-explore-daylight.jpg` — entrance, daylight
- `stage4b-explore-nocturne.jpg` — entrance, nocturne
- `stage4b-explore-selected-daylight.jpg` — plate I focused, card on the right
- `stage4b-explore-selected-nocturne.jpg` — right-wall plate IV, card on the left
- `stage4b-explore-side-room.jpg` — skylit side chamber with bench, rug, mirror
- `stage4b-explore-lite.jpg` — automatic lite path at 1440 × 900
- `stage4b-explore-mobile.jpg` — 390 × 844 compact composition
- `stage4b-explore-mobile-selected.jpg` — mobile focus, card below the image
- `stage4b-explore-fallback.jpg` — WebGL-unavailable fallback
- `stage4b-explore-compare.jpg` — before/after comparison sheet
- `stage4b-explore-interaction.gif` — real-time interaction recording: scroll,
  rail selection, focus, Escape return (24 frames over 6.5 s, 2.23 MiB,
  captured at SwiftShader's own slow frame rate; it is evidence, not a 60 fps
  showreel)

### Checks

```
npx tsc --noEmit                         exit 0
AXE (idle / card / mobile)               0 violations, 0 violations, 0 violations
v2 console errors                        0 across desktop, card, theme, mobile, fallback
Desktop focus camera                     (-0.72, 1.80, -1.37), FOV 46
Mobile 390 × 844                         compact, FOV 66, card 370 × 198.6 at y 635, overflow 0
Touch tap                                selects dev-plate-i, card present, scrollHeight 844
Touch swipe                              walk z 0.28 -> -3.35
Theme switch with plate open             keeps dev-plate-iv and card; side flips left
WebGL fallback                           rendered, 0 console errors
Stage 4 legacy suite                     all assertions PASS, 0 console errors
Stage 1 / Stage 2 parity                 exit 0, 0 console errors, approved assertions matched
Real gate unlock                         Lazy chunk loaded only after entering Explore; v2 ready
Theme reload                             Nocturne persisted across reload
Card next/previous + Escape               i -> ii, card kept; Escape returned to Explore, card cleared
Wheel while focused                      focus null, card cleared
npm run build                            1,299,070 B single file · 731.22 kB gzip
Production bundle marker scan            0 (no vx- / __exploreV2 / The Memory Room)
```

The production single-file build is not used as a byte-parity claim here. An
intermediate build during this branch produced a slightly different size, so the
stronger isolation checks are the marker scan above, the zero visitor CSS/class
references in `dist/index.html`, and the fact that `App.tsx` never imports the
visitor tree.

## 10. Seven answers

**1. Does it feel like a real room you walk through?**
Yes. It is real geometry rendered with WebGL: seven metres wide, 4.9 m high and
32 m long, with a real camera at eye height moving through it. Wheel, drag and
swipe move the camera, not a CSS layer; shadows, occlusion, perspective and the
changing parallax of the wall, benches and cat are generated by the scene. The
one caveat is scale: it reads as a long private gallery, not a small domestic
room.

**2. Are the photographs physically present?**
Yes. Each is a constructed object with frame, mat, glass, backing, plaque,
hanging hardware, picture light and contact shadow, mounted on a wall, a
freestanding frame, a ceiling cable or an alcove shelf. Selection does not lift
the image out of the world; the camera steps to a three-quarter view and a paper
card appears beside the actual object.

**3. Is the composition and photography treatment premium and cinematic?**
Mostly, and substantially beyond Stage 4. Warm plaster, travertine, brass, a
long raking shadow and an asymmetric plan give it a point of view; the six
studies are treated as uncaptioned works rather than scrapbook cards. The honest
weak points are that the daylight close-up can blow out the plaster beside a
frame, and the room is more institutional corridor than intimate parlour. No
reference video existed in the workspace, so this was judged from the written
brief and the Stage 4 references, not from a motion reference.

**4. Do daylight and nocturne both work?**
Yes. Both are authored scenes with distinct materials, exposure, fog, practicals
and sky, not a colour filter. Daylight is a warm late-afternoon room; nocturne
is a near-black limewash room with blue window light, glowing pendants and
spotlit prints. Both were captured at the entrance and in selection; switching
while a plate is open keeps the plate, its card and its focus. Nocturne around a
focused right-wall print is very dark by design; it remains legible but is the
least forgiving view.

**5. Does selection stay physical and usable?**
Yes. The focus camera solves distance from the frame and keeps the floor,
ceiling and wall in shot; the card is a label beside the work, not a modal. On
mobile the photograph remains visible above a 370 × 198.6 card that ends at
y = 834 inside an 844 px viewport, with zero horizontal overflow. Escape returns
to the room instead of leaving the world, and a right-wall plate flips the card
left. The card does not automatically take keyboard focus (see gap above).

**6. Does it hold up on mobile, low power and assistive technology?**
The tested paths do: compact camera and card, touch tap and swipe, lite mode,
reduced motion, keyboard station/digit/Escape controls, visible focus, live
announcements, and a clean WebGL-unavailable fallback. axe reports no WCAG A/AA
violations in the three states tested. What is **not** proven is real-device
frame rate, battery cost or a screen-reader session on iOS/Android; all rendering
evidence here is SwiftShader software WebGL, and the interaction GIF is visibly
slow for that reason.

**7. Is it ready for real content and integration?**
The renderer and interaction are ready for a real adapter; the content is not.
`mockContent.ts` is isolated, typed and marked mock, and the six images are
procedural placeholders. The next work is a published-wall adapter, real
photographs with approved alt text and captions, an approved cat asset/rig, the
final SS/SM treatment, a real-device performance pass, and the production
integration contract. Stage 4 remains reachable as a fallback at
`?explore=legacy`, and the v2 chunk is lazy so the rest of the visitor app does
not pay for three.js until Explore opens.

## 11. Limitations and honest non-claims

- **No reference video** was present in the repository, so motion was judged
  without one.
- **No real photographs, captions, dates, places or people** are depicted. The
  six images are procedural studies, and the card says so.
- **No approved SS/SM character art or cat rig** exists; v2 therefore depicts
  neither SS/SM nor a rigged cat, only a stylised placeholder cat.
- **No production data contract** is implemented; the mock view model is a
  proposal.
- **No real-device FPS** measurement. Headless SwiftShader is not a phone or a
  laptop GPU.
- **Lite mode is not visually identical** to full: it removes shadows and the
  floor reflection and lowers DPR.
- **The card is non-modal**, so the room stays interactive behind it. That is a
  deliberate choice for physicality, and a point to revisit for screen readers.
- **No audio tour** or sound design is added in Explore; existing global sound
  behaviour is unchanged.
- **The Stage 4 fallback still uses its earlier generated AI plates**; they are
  legacy-only and never shown in the v2 path.
