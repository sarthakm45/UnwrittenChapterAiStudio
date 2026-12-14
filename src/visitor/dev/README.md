# Visitor harness

Runs the visitor experience standalone, with mock ports, without touching the
application shell.

```bash
npx vite --config src/visitor/dev/vite.visitor.config.ts
```

Then open `http://localhost:5180/src/visitor/dev/` (or the platform's live
preview for that port, same path). The server binds `0.0.0.0` and accepts the
preview host, so it can be checked on a phone.

The Vite root is the repository root, not `dev/`. That is deliberate: the
harness must load the same Tailwind sources as production, otherwise utilities
used by the existing Chapter 01 scenes (motes, absolute positioning) are never
generated and the film silently loses its art.

- Type check: `npx tsc --noEmit`
- App build (proves zero impact): `npm run build`

Harness-only behaviour:

- Settings, progress and the edition preference are written to
  `ouc.visitor.dev.*` / `ouc.visitor.prefs.v1`. Real prototype keys are only
  read for display parity, never written.
- “Harness reset” in the chrome clears those keys. Production exposes no reset.
- Sound starts muted, as browsers require a gesture. Use the sound control in
  the chrome to enable the existing audio engine. Once enabled, the preference
  survives a refresh and the next tap re-opens the audio context.
- `window.__visitorAudio` exposes counters (enable / disable / ambient / moods /
  reveal start-stop) so a script can prove there is no duplicate ambient loop.

Stage 1 verification (inside the film): title auto-advances at 5.2 s; eight rail
jumps reproduce the eight captions in order; Space pauses, Escape pauses without
leaving, arrows move one scene; leaving at scene 5 writes a resume bookmark that
survives a refresh; completing the chapter records progress once, clears the
bookmark, and a second viewing does not duplicate the completion. Settings,
Si's room and the sealed Explore door are checked in the same pass. Screenshots
are in `screenshots/`; the full report is `../docs/stage1-parity.md`.
