# Stage 2 — editorial design system

Status: **implemented and verified, awaiting review.**
Stage 1 remains unchanged in behaviour and was re-verified after these changes.

## Intent

One luxury-editorial language across every visitor world, without redesigning
the application or touching the Chapter 01 scenes. The system is small enough to
hold in your head and structured so Explore and the Scrapbook can be built from
the same parts.

## Visual changes

### One page architecture

Every world now opens with the same masthead:

```
─────────────────────────────────────────  ← ink rule
KICKER (gold)                 ASIDE (meta)
Display title.
Deck — one or two sentences, 58ch max.
─────────────────────────────────────────  ← hairline, optional meta row
```

and closes with a folio: an ink rule with three text fragments (subject,
edition/state, draft or progress note). Atrium, Story, Si, Settings and the
preparation worlds all use it. On phones the supplementary aside is hidden so
the kicker keeps one line.

### Type scale

Added to `tokens.css` and used instead of per-file `clamp()` values:

| Token | Use |
|---|---|
| `--v-type-display` | page titles (`Story.`, `Si.`, `Settings.`) |
| `--v-type-title` | detail titles (selected chapter) |
| `--v-type-quote` | Si's scripted line |
| `--v-type-deck` | page decks, story summaries |
| `--v-type-meta` / `--v-type-micro` | kickers, captions, states, film HUD |

Line-height, tracking (`--v-tracking-kicker`, `--v-tracking-meta`) and the
serif/sans pairing are tokens now. Body prose stays Cormorant; labels, folios and
controls stay Jost. Caveat is unchanged and still used only for the cover note.

### Rhythm and rules

An 8px spacing scale (`--v-space-1…8`), page widths (`--v-page-max` 1320px,
`--v-page-narrow` 1120px), section gap and gutters are tokens. Major structure
uses a 1px ink rule; rows, grids and secondary divisions use the existing
hairline. Gold is reserved for numerals, selection, the draft-note edge and
small accents; oxblood for the title full stop and selected/awaiting states.

### Story

- Index rows have a 42px numeral column, larger titles and a quieter milestone
  line; status sits at the right on desktop and stacks under the title on phones.
- The selected chapter gains a gold inset rule, a warm wash and an oxblood
  numeral/title. This is a visible selection state, not a new interaction.
- The detail pane is a plate: ink rule, "Selected · chapter 01 · milestone",
  title at `--v-type-title`, body at 46ch, then a ruled action row. Resume stays
  a quiet link beside Begin/Watch again.
- Completion now reads as a kicker; "Awaiting script" is a gold kicker.
- A folio closes the page.

### Si

- The portrait is a captioned plate: "Plate II · Si, at four ages" / "Original
  rig". The existing `SiCharacter` rig is untouched.
- Her line is a pull quote: a restrained gold hanging quotation mark, line
  counter and "No invented dialogue" meta above, attribution below.
- The portrait now fits the full figure at every age (`height: 98%`, width auto)
  instead of cropping the adult head at the arch; this is a framing fix only.
- Ages keep their exact controls; only padding and a 32/40px touch target changed.
- Actions sit on a ruled row.

### Settings

- Sections use the shared numbered `Section` primitive: gold roman numeral,
  serif section title, ruled body. The six existing sections and their approved
  labels/copy are unchanged.
- Rows keep their full-width click target, now with a 48px minimum; labels are
  slightly larger; sliders and switches are unchanged functionally.
- Page closes with the folio.

### Atrium and preparation worlds

- Atrium uses the shared masthead and folio; the contents list, cover plate and
  Si guide keep their composition. Cover caption typography is unified.
- Explore/Scrapbook/Ending placeholders use `PageHeader`, a clearly separated
  `DraftNote` and a folio that states "Draft copy · not approved".
- Mobile contents metadata no longer leaves a dangling separator when it wraps.

### Chapter

Visual tokens only. Captions, title card, HUD labels, pause and end cards now use
the shared meta tracking and type sizes. Scene components, durations, captions,
moods, controls, rails, audio and resume behaviour are untouched.

## Reusable primitives

`design/primitives.tsx` exports:

- `WorldPage` — scroll stage + page container (`narrow` variant).
- `PageHeader` — masthead rule, display title with heading focus, deck, meta, aside.
- `Section` — numbered section with head/body slots.
- `PullQuote` — large serif quote with optional citation.
- `DraftNote` — labelled development copy, never for approved story content.
- `Folio` — closing rule with up to three fragments.
- Existing `Kicker`, `Caption`, `StageStamp` retained.

Shared classes added in `base.css`: `.v-page`, `.v-page-head`, `.v-page-rule`,
`.v-page-title`, `.v-page-deck`, `.v-page-meta`, `.v-section*`, `.v-quote*`,
`.v-draft-note`, `.v-folio`, `.v-plate`, `.v-plate-cap`, `.v-serif`.

## Files

Created:

- `docs/stage2-editorial-system.md` (this report)
- `docs/photo-wall-contract.md`, `docs/photo-wall-contract.example.json`
  (proposal only — see below)

Modified:

- `design/tokens.css`, `design/base.css`, `design/primitives.tsx`, `design/worlds.css`
- `worlds/Atrium.tsx`, `worlds/StoryWorld.tsx`, `worlds/SiWorld.tsx`,
  `worlds/SettingsWorld.tsx`, `worlds/PlaceholderWorld.tsx`
- `README.md`

No file outside `src/visitor/` changed. No chapter scene, audio engine, port
contract, admin file or application shell was touched.

## Photo Wall contract (proposal)

`docs/photo-wall-contract.md` defines the three-layer model requested:

1. `MediaAsset` — an uploaded photograph in the library.
2. `PhotoPlacement` — a photograph assigned to a wall, with layout, depth,
   frame, compact overrides and approved metadata.
3. `PublishedWallBundle` — an immutable published composition that the visitor
   reads; drafts are never served to visitors.

It includes the full schema, a valid example JSON, the admin → preview →
publish → visitor data flow, validation rules, asset-reference requirements,
mode compatibility, versioning/migration policy, open questions for Claude and
the conditions for calling the contract final.

**Status: proposal, not final.** Claude must reconcile it with the Admin Studio
model before Stage 4 begins. No Explore or Admin code was written.

## Verification

```
npx tsc --noEmit                         exit 0, no output
rm -rf dist && npm run build             491 modules
dist/index.html                          1,298,788 B (731.15 kB gzip)
visitor markers in production bundle     0
```

The production bundle is byte-size identical to the pre-visitor baseline, so the
new CSS/TS is not reachable from `App.tsx`.

One build-isolation detail: Tailwind's automatic source detection reads Markdown
as candidate source and can turn words such as "block" or "grid" into utilities.
`src/visitor/docs/.gitignore` excludes Markdown from that scan (documents are
tracked; new ones need `git add -f` once). Without it the production CSS grew by
309 bytes even though no visitor module was imported; with it the bundle is
exactly the baseline again.

Stage 1 parity suite re-run unchanged against this tip:

```
TITLE_AUTO_ADVANCE_5_2S true     CAPTIONS_MATCH true        ARROWS_OK true
ESC_PAUSES true                  SPACE_PAUSES true
RESUME_LABEL Resume · scene 5 of 8
RESUME_AFTER_REFRESH Resume · scene 5 of 8
PROGRESS_END {"completed":[1],"resume":null}
SECOND_END true  PROGRESS_SECOND_END {"completed":[1],"resume":null}
STORY_DONE_MARK true             RESUME_AFTER_END false
AUDIO ambient 1, reveal 9/9      SETTINGS_SECTIONS 6
SI_LINE / SI_AGE_PRESSED pass    EXPLORE_LOCKED true
MOBILE_OVERFLOW 0                ERRORS none
```

Editorial pass:

```
OVERFLOW desktop (Atrium/Story/Si/Settings/Explore) 0
OVERFLOW mobile  (Atrium/Story/Si/Settings)         0
Page title desktop 105.6px, section title 27.2px (token-driven)
ERRORS none
```

## Screenshots

`src/visitor/dev/screenshots/`

- `stage2-atrium-desktop.jpg`, `stage2-story-desktop.jpg`,
  `stage2-si-desktop.jpg`, `stage2-settings-desktop.jpg`,
  `stage2-explore-desktop.jpg`
- `stage2-atrium-mobile.jpg`, `stage2-story-mobile.jpg`,
  `stage2-si-mobile.jpg`, `stage2-settings-mobile.jpg`
- Stage 1 screenshots were regenerated against the new system to keep the
  parity evidence current.

## Known limitations

1. **Scene framing on phones** remains full-bleed from the original player; a
   tall phone crops the 16:9 scene. Still a decision for a later stage.
2. **Si on phones** still puts the portrait before her line, so the first quote
   begins near the fold. Deliberate for presence; can be reduced further.
3. **Story detail on phones** sits after the ten-row index. A sticky mobile
   detail sheet was considered and rejected for Stage 2 because it changes
   navigation more than the editorial system should.
4. **Section title size** (27px serif) is intentionally large; it is the main
   hierarchy change in Settings and can be tuned without touching structure.
5. **Photo walls** are a proposal only; Explore, the cat and SS/SM remain
   unimplemented until the contract is reconciled.
6. No physical Android device was used for this pass; phone checks were run at
   390 × 844 in Chromium. The live preview is available for a real device.
