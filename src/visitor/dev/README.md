# Visitor harness

Runs the visitor experience standalone, with mock ports, without touching the
application shell.

```bash
npx vite --config src/visitor/dev/vite.visitor.config.ts
```

Then open the printed URL (default `http://localhost:5180`) or the platform's
live preview for that port. The server binds `0.0.0.0` and accepts the preview
host, so it can be checked on a phone.

- Type check: `npx tsc --noEmit`
- App build (proves zero impact): `npm run build`

Harness-only behaviour:

- Settings, progress and the edition preference are written to
  `ouc.visitor.dev.*` / `ouc.visitor.prefs.v1`. Real prototype keys are only
  read for display parity, never written.
- “Harness reset” in the chrome clears those keys. Production exposes no reset.
- Sound starts muted, as browsers require a gesture. Use the sound control in
  the chrome to enable the existing audio engine.
