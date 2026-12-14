# Stage 1 — navigation parity, Story, Chapter 01, Si, Settings

Status: **implemented, verified, awaiting review.** Stage 2 has not started.

This stage ports the existing visitor journey into the world system without
touching the application shell. The eight Chapter 01 scenes are mounted as they
are, through the existing `Scene` components, primitives and styles.

## What changed

New files:

- `chapter/useScenePlayer.ts` — the chapter clock: scene index, run counter,
  pause semantics, resume bookmark, mood cues, reveal score and completion.
- `chapter/ChapterPlayer.tsx` — film chrome: title card, HUD, scene rails,
  subtitles, pause overlay, final reveal title, end card.
- `worlds/StoryWorld.tsx` — ten-milestone index plus a single detail panel.
- `worlds/ChapterWorld.tsx` — mounts the chapter film inside the world system.
- `worlds/SiWorld.tsx` — Si's room: portrait, scripted lines, four ages.
- `worlds/SettingsWorld.tsx` — settings sections i–vi.
- `chrome/SiPresence.tsx`, `content/si.ts`, `design/worlds.css`.

Changed, all inside `src/visitor/`: `VisitorRoot.tsx` (CSS import, first-gesture
audio unlock), `navigation/{types,worlds,WorldHost,WorldProvider}.tsx`
(`chapter` world, Escape deferral), `chrome/WorldChrome.tsx` (`data-quiet` while
the film is on), `worlds/{Atrium,PlaceholderWorld}.tsx` (Si portrait, `chapter`
entries), `integration/{ports,audioPort,MockVisitorPorts}.tsx` (visitor ports).

Nothing outside `src/visitor/` was modified. No `useApp()` call is made anywhere
in the visitor tree; `App.tsx`, `AppContext.tsx` and `src/admin/**` are untouched.

## Scene parity

The film reads `SCENES` from `src/chapter/scenes.tsx` directly. No scene was
recreated, simplified or re-timed.

| # | Scene | Duration | Caption | Mood |
|---|---|---|---|---|
| 1 | A classroom | 9.5 s | Second semester. A classroom. Someone is writing. | dark |
| 2 | The bell | 5.2 s | The bell. | dark |
| 3 | The door | 8.5 s | The door opens. Everyone is coming back. | warm |
| 4 | A laugh | 8.5 s | Behind him, a girl is laughing. He can’t quite see her face. | warm |
| 5 | Days pass | 7.6 s | Ten, maybe fifteen days pass. | warm |
| 6 | Preparations | 9.0 s | Traditional Day is coming. The college is getting ready. | bright |
| 7 | Anticipation | 6.2 s | Everyone turns toward the door. | bright |
| 8 | Her entrance | 15.5 s | Her entrance. | bright |

Total 70.0 s. The verification run jumps through the rails and reads each
caption back from the DOM; all eight match, in order (`CAPTIONS_MATCH true`).

## Interaction parity

| Behaviour | Original `Chapter01.tsx` | Visitor Stage 1 |
|---|---|---|
| Title card advance | 5,200 ms timer, tap anywhere | same timer; tap, Enter or Space also skips |
| Scene clock | one `setTimeout` per scene, scene duration | identical |
| Scene change | `AnimatePresence`, fade 1.6 s first scene / 1 s after | identical |
| Space | pause / resume | identical |
| Arrow keys | jump one scene while playing | identical |
| Escape | pause while playing | identical; the world provider defers so it does not also leave |
| Pause semantics | scene restarts from its beginning | identical |
| Rails / arrows | jump to any scene | identical |
| Reveal score | starts at scene 5, stops on pause/leave | identical, plus requests made before audio unlock start on first gesture |
| Final title | appears on scene 8 after 12.6 s | identical |
| End card | after last scene, Back to chapters / Watch again | identical; `Watch again` is `jump(0)` |
| Completion | `completeChapter(1)` when mode is `end` | once per viewing; ports keep progress idempotent |

One deliberate, documented difference: scene 1 is not written as a resume
bookmark. A bookmark at the first scene is indistinguishable from no bookmark
and produced a meaningless “Resume · scene 1 of 8” after a completed chapter.
Scenes 2–8 bookmark exactly as the original does.

## Ports used by this stage

`integration/ports.ts` now exposes `SettingsView`, `ProgressView`, `SessionView`,
`EndingPort`, `AudioPort` and `VisitorPorts`. Settings mirror the application
keys (`master`, `music`, `sfx`, `ambient`, `muted`, `subtitles`, `reduceMotion`,
`largeText`, `highContrast`, `soundChoice`) and add the visitor-only
`PresentationMode` in `ouc.visitor.prefs.v1`. `EndingPort` is a fixed stub until
the Stage 5 contract decision; nothing calls it yet.

`audioPort.ts` is a thin guard over `src/audio/engine.ts`:

- `enable()` initialises the engine and starts exactly **one** ambient loop.
- `startAmbient(mood)` after that only reshapes the same loop.
- `setMood` records the mood; `revealScore()` returns a stop function and starts
  immediately if audio is unlocked, otherwise on the next `enable()`.
- When sound is off every call is a no-op.
- In the harness only, counters are published on `window.__visitorAudio`.

## Verification

Commands run on the branch:

```
npx tsc --noEmit                     # exit 0, no output
rm -rf dist && npm run build         # 491 modules, dist/index.html 1,298,788 B (731.15 kB gzip)
```

The bundle is byte-identical to the pre-Stage-1 baseline, and `dist/index.html`
contains no visitor marker (`visitor-root`, `__visitorAudio`), proving the
production app does not import the visitor tree yet.

Browser verification used the harness at `/src/visitor/dev/` (390 × 844 and
1440 × 900). Every line below is a real result from the final run; there were no
page errors and no console errors.

```
STORY_HEAD Story.                       STORY_ROWS 10
TITLE_CARD true                         TITLE_AUTO_ADVANCE_5_2S true
MOTE_POSITION absolute                  SUBTITLE Second semester. A classroom. Someone is writing.
CAPTIONS_MATCH true                     ARROWS_OK true
ESC_PAUSES true  STILL_CHAPTER true     SPACE_PAUSES true
RESUME_LABEL Resume · scene 5 of 8      PROGRESS_MID {"completed":[],"resume":{"chapter":1,"scene":4}}
RESUME_AFTER_REFRESH Resume · scene 5 of 8
RESUME_NO_TITLE true  RESUME_SCENE_TEXT Ten, maybe fifteen days pass.
END_CARD true                           PROGRESS_END {"completed":[1],"resume":null}
PROGRESS_AFTER_WAIT same               SECOND_END true  PROGRESS_SECOND_END {"completed":[1],"resume":null}
PROGRESS_RELOAD {"completed":[1],"resume":null}
STORY_DONE_MARK true                    RESUME_AFTER_END false
ARIA_CURRENT [Story, Explore, Si, Settings]
EXPLORE_LOCKED true                     SETTINGS_SECTIONS 6
RM_SWITCH {on:true,checked:true}        LG_SWITCH {on:true,checked:true}
SETTINGS_STORED 0.4                     SESSION_CONSENT declined
SI_LINE …Oh! Someone’s here.           SI_LINE_2 Hi. I’m Si AI. I’ll be walking you through this place…
SI_AGES 4  SI_AGE_PRESSED 8
MOBILE_OVERFLOW 0                       MOBILE_OVERFLOW_SETTINGS 0
ERRORS none
```

Audio lifecycle (same run):

```
AUDIO_ENABLE                 enable 1, ambient 1, mood []
AUDIO_MOUNT                  ambient 1, mood ["dark"]          # after entering the film
AUDIO_REVEAL                 mood [... "warm"], revealStart 1    # scene 5
AUDIO_LEAVE                  ambient still 1, revealStop = revealStart
AUDIO_AFTER_REFRESH_GESTURE  enable 1, ambient 1, revealStart 1    # queued score starts on first tap
```

One ambient loop for the whole session, gesture-based init, mood changes in
scene order, paired reveal start/stop, and a clean stop on unmount.

What was checked by hand as well as by script:

- Title card skipping with touch and keyboard; Space/←/→/Escape in the film.
- Pause overlay: Resume scene, Restart chapter, Subtitles toggle, Leave to chapters.
- Story: ten rows, completed mark, “Resume · scene 5 of 8”, resume after refresh.
- Settings i–vi, all sliders and toggles, camera consent withdrawal, sign-out row.
- Si: five scripted lines, Continue, four age chips, portrait at all ages.
- Explore remains sealed until five chapters exist, as before.
- 390 px phone: no horizontal overflow on Story, Settings, Si or the film; touch
  targets enlarged in the film HUD and sliders.

## Screenshots

`src/visitor/dev/screenshots/stage1-*.jpg`

- `story-desktop`, `chapter-desktop`, `pause-desktop`, `end-desktop`,
  `settings-desktop`, `si-desktop`
- `story-mobile`, `chapter-mobile`, `si-mobile`, `settings-mobile`

## Known limits and questions for Stage 2

1. **Portrait framing.** The original player is full-bleed; on a 390 × 844 phone
   the 16:9 scene is heavily cropped (the first scene shows the pen and desk).
   Parity kept that behaviour. A contained 16:9 film window for tall screens is
   the obvious fix, but it changes the original presentation, so it should be an
   explicit decision rather than a silent polish.
2. **Si copy.** Only her five already-approved lines are used. The intro’s
   “three doors: Story, Explore and Settings” line is excluded because the hub
   now has four destinations; replacement copy is needed.
3. **Scene 1 bookmark.** See above; reversible in one line if exact bookmark
   parity matters more than the UX.
4. **Sound after refresh.** If a visitor refreshes while inside the film, the
   ambient loop resumes on their first tap at the chapter’s current mood; the
   reveal score also joins then. Normal navigation has no such gap.
5. **Ending.** `EndingPort` is a fixed object. Yes/No paths, the reveal, the
   countdown and Session Closed remain Stage 5.
