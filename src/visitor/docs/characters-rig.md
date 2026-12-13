# Character handoff — approved anime designs

Anime Mode is the primary experience. SS and SM must ultimately use the actual
approved anime designs and handcrafted animations. Faceless, rim-lit figures are
temporary placeholders in Explore only; the visitor content registry marks them
`pending`, and production renders a portrait-pending plate instead of a fake
human.

## Si

Si's existing handcrafted rig (`src/components/SiCharacter.tsx`) is her approved
representation: four ages, traditional / default outfits, seven moods, eye
tracking. The visitor imports it read-only and does not redraw it.

## SS and SM — required handoff

- **Format:** SVG rig with named layers, or a sprite sheet with documented frame
  size. One format per character, consistent between both.
- **Canvas:** 1:2 portrait, anchor at the feet, one grid unit = 1 px at 1×.
- **Layers, back to front:** hair-back, body, outfit, arms, head, face,
  hair-front, accessories, expression overlay.
- **States:** idle, turn, walk, laugh, reach, look-down, curtain (for the
  ending). Each state needs loop / one-shot and a duration in ms.
- **Expressions:** neutral, warm, shy, amused, serious. No dialogue is bundled
  with artwork.
- **Budget:** ≤ 120 KB per character compressed; ≤ 6 concurrent animated
  elements; no per-frame JS.
- **Naming:** `src/visitor/characters/approved/<id>/<state>.<ext>`, registered in
  `characters/registry.ts` (added in Stage 4) with status `approved-anime`.
- **Alt text:** a short factual description per pose, supplied with the artwork.

Until artwork arrives, Explore may show a temporary presence. The registry gate
must make shipping the placeholder impossible: absent or pending artwork renders
a labelled portrait-pending plate, never the silhouette.
