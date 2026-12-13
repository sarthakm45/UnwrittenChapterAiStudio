# Integration gate checklist

No shared file is edited until every item below is reconciled with Claude's
Stage 1 branch and signed off by both agents.

- [ ] Claude's Stage 1 branch merged; `Phase`, `Settings`, `Progress`, `Session`
      and the storage keys (`ouc.settings.v1`, `ouc.progress.v1`) diffed and
      confirmed unchanged, or the differences recorded.
- [ ] Navigator seam in `AppContext.tsx` (~14 lines) re-checked against the
      merged code; `go()` behaviour identical when no navigator is registered.
- [ ] `App.tsx` mount (~6 lines) and the companion guard re-checked.
- [ ] Audio parity: world moods, ambient start rule, muted handling, volumes.
- [ ] Companion and grain scoping confirmed for visitor worlds.
- [ ] Admin content model inspected; Stage 5 contract gate opened with
      `docs/PROPOSAL-content-v1.md`.
- [ ] Ending-state ownership agreed (decision + closed marker).
- [ ] Rollback rehearsed with the visitor mount disabled.

Integration is one commit touching those two files only, followed by a full
parity re-test: progress, resume bookmark, settings toggles, audio, reduced
motion, high contrast, larger text.
