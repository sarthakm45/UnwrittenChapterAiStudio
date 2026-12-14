import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { Folio, Kicker, PageHeader, Section, WorldPage } from "../design/primitives";

/*
  Settings, re-presented for the visitor.

  Section names, hints and explanatory copy are the existing approved strings
  from src/screens/Settings.tsx. Behaviour is routed through VisitorPorts, so
  the same controls can be wired to the app context at the integration gate.
*/

function Toggle({
  on,
  onChange,
  label,
  hint,
}: {
  on: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="v-setting-row"
    >
      <span>
        <span className="v-setting-label">{label}</span>
        {hint ? <span className="v-setting-hint">{hint}</span> : null}
      </span>
      <span className="v-switch" data-on={on} aria-hidden="true">
        <span />
      </span>
    </button>
  );
}

function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="v-setting-slider">
      <span className="v-kicker">{label}</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
      />
      <span className="v-setting-value">{Math.round(value * 100)}</span>
    </label>
  );
}

export function SettingsWorld() {
  const ports = usePorts();
  const { enter } = useWorld();
  const { settings, setSettings, session, setSession, progress } = ports;

  const cameraLabel = {
    unknown: "Not yet asked",
    granted: "Allowed for the face check (released afterwards)",
    declined: "Declined — the camera stays off",
  }[session.cameraConsent];

  const toggleSound = (on: boolean) => {
    if (on) {
      ports.audio.enable();
      setSettings({ muted: false, soundChoice: "on" });
    } else {
      ports.audio.disable();
      setSettings({ muted: true, soundChoice: "off" });
    }
  };

  return (
    <WorldPage label="Settings" narrow>
      <PageHeader
        kicker="Quietly adjust · six sections"
        aside="Unchanged behaviour"
        title={
          <>
            Settings<span className="v-accent">.</span>
          </>
        }
        deck="Sound, captions, access and privacy — the controls behave exactly as they do in the prototype."
        meta={
          <>
            <Kicker>Six sections</Kicker>
            <Kicker>Prototype settings</Kicker>
          </>
        }
      />

        <Section no="i" title="Sound & music" className="v-setting-section">
          <Toggle
            on={!settings.muted}
            onChange={toggleSound}
            label="Sound"
            hint="Everything is synthesised in your browser — no files are downloaded."
          />
          <Slider label="Master" value={settings.master} onChange={(v) => setSettings({ master: v })} />
          <Slider label="Music" value={settings.music} onChange={(v) => setSettings({ music: v })} />
          <Slider label="Effects" value={settings.sfx} onChange={(v) => setSettings({ sfx: v })} />
          <Slider label="Ambience" value={settings.ambient} onChange={(v) => setSettings({ ambient: v })} />
          <div className="v-setting-inline">
            <button
              type="button"
              className="v-quiet"
              onClick={() => {
                if (settings.muted) toggleSound(true);
                ports.audio.chime(3);
              }}
            >
              Play a test chime
            </button>
          </div>
        </Section>

        <Section no="ii" title="Subtitles" className="v-setting-section">
          <Toggle
            on={settings.subtitles}
            onChange={(v) => setSettings({ subtitles: v })}
            label="Scene captions"
            hint="Short written descriptions of what is happening, shown over cinematic scenes."
          />
        </Section>

        <Section no="iii" title="Accessibility" className="v-setting-section">
          <Toggle
            on={settings.reduceMotion}
            onChange={(v) => setSettings({ reduceMotion: v })}
            label="Reduce motion"
            hint="Softens camera moves, flicker and ambient animation."
          />
          <Toggle on={settings.largeText} onChange={(v) => setSettings({ largeText: v })} label="Larger text" />
          <Toggle
            on={settings.highContrast}
            onChange={(v) => setSettings({ highContrast: v })}
            label="Higher contrast"
            hint="Brighter text and accents."
          />
        </Section>

        <Section no="iv" title="Camera & privacy" className="v-setting-section">
          <p className="v-setting-statement">{cameraLabel}</p>
          <p className="v-setting-copy">
            The camera is only used on the face-check step, as a live preview on your own screen. In this prototype
            no image or video is recorded, uploaded, analysed or stored, and the camera is released the moment the
            mock check ends.
          </p>
          <div className="v-setting-inline">
            <button
              type="button"
              className="v-quiet"
              onClick={() => setSession({ cameraConsent: "declined" })}
            >
              Withdraw camera consent
            </button>
          </div>
        </Section>

        <Section no="v" title="Account & session" className="v-setting-section">
          <p className="v-setting-statement">{session.email ?? "No email entered this session"}</p>
          <p className="v-setting-copy">Prototype session — nothing is stored on a server.</p>
          <div className="v-setting-inline">
            <button
              type="button"
              className="v-link"
              onClick={() => {
                ports.signOut();
                enter("atrium");
              }}
            >
              End session
            </button>
            <button type="button" className="v-quiet" onClick={ports.resetProgress}>
              Erase saved progress
            </button>
          </div>
        </Section>

        <Section no="vi" title="Prototype tools" className="v-setting-section">
          <p className="v-setting-copy">
            Only Chapter 01 has a directed scene so far. These shortcuts let you review the rest of the experience.
            They would not exist in the final build.
          </p>
          <p className="eyebrow v-setting-progress">{progress.completed.length} of 10 chapters marked complete</p>
          <div className="v-setting-stack">
            <button
              type="button"
              className="v-quiet"
              onClick={() => {
                for (let n = 1; n <= 5; n += 1) ports.completeChapter(n);
              }}
            >
              Mark chapters 1–5 complete (unlock Explore)
            </button>
            <button type="button" className="v-quiet" onClick={() => enter("ending")}>
              Preview the ending sequence
            </button>
            <button type="button" className="v-quiet" onClick={() => enter("si", "replay")}>
              Replay Si AI’s introduction
            </button>
          </div>
        </Section>

      <Folio left="Settings · six sections" center="Prototype session" right="Nothing stored on a server" />
    </WorldPage>
  );
}
