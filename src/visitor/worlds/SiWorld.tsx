import { useEffect, useState } from "react";
import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { Caption, Folio, Kicker, PageHeader, PullQuote, WorldPage } from "../design/primitives";
import { AGE_LABELS, SiCharacter, type Age } from "../../components/SiCharacter";
import { SI_LINES } from "../content/si";

/*
  Si's room.

  Only her existing scripted lines appear here (content/si.ts), with the same
  four-age rig. There is no invented dialogue and no simulated chat: the real
  conversation belongs to a later, approved stage.
*/
export function SiWorld() {
  const ports = usePorts();
  const { enter, node } = useWorld();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState<Age>(3);

  const line = SI_LINES[Math.min(step, SI_LINES.length - 1)];
  const lastLine = step >= SI_LINES.length - 1;

  useEffect(() => {
    if (node === "replay") setStep(0);
  }, [node]);

  // The "four ages" line walks through her four looks, as it does in the intro.
  useEffect(() => {
    if (!line.ages) {
      setAge(3);
      return;
    }
    setAge(0);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      if (current > 3) {
        window.clearInterval(timer);
        return;
      }
      ports.audio.chime(current * 2);
      setAge(current as Age);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [line, ports.audio]);

  const advance = () => {
    if (lastLine) return;
    ports.audio.chime(step + 1);
    setStep((value) => Math.min(SI_LINES.length - 1, value + 1));
  };

  const restart = () => {
    ports.audio.chime(1);
    setStep(0);
  };

  return (
    <WorldPage label="Si">
      <PageHeader
        kicker="Your guide"
        aside="Scripted for now"
        title={
          <>
            Si<span className="v-accent">.</span>
          </>
        }
        deck="Part guide, part very curious companion. Her replies are scripted for now — and she never makes anything up about the story."
      />

      <div className="v-si-grid">
        <div className="v-si-stage">
          <figure className="v-plate v-si-plate">
            <div className="v-si-portrait">
              <SiCharacter
                age={age}
                mood={line.mood}
                look={line.look}
                className="v-si-portrait-svg"
              />
            </div>
            <figcaption className="v-plate-cap">
              <Caption>Plate II · Si, at four ages</Caption>
              <Kicker>Original rig</Kicker>
            </figcaption>
          </figure>

          <div className="v-ages" role="group" aria-label="Si’s ages">
            {AGE_LABELS.map((label, index) => (
              <button
                key={label}
                type="button"
                className="v-age"
                aria-pressed={age === index}
                onClick={() => {
                  setAge(index as Age);
                  ports.audio.chime(index * 2);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="v-si-script">
          <div className="v-si-meta">
            <Kicker>
              Line {Math.min(step + 1, SI_LINES.length)} / {SI_LINES.length}
            </Kicker>
            <Kicker>No invented dialogue</Kicker>
          </div>

          <PullQuote textClassName="v-si-line" cite="Si AI · your guide">
            {line.text}
          </PullQuote>

          <div className="v-actions">
            {!lastLine ? (
              <button type="button" className="v-link" onClick={advance}>
                Continue
              </button>
            ) : (
              <button type="button" className="v-link" onClick={() => enter("story")}>
                Read the Story
              </button>
            )}
            <button type="button" className="v-quiet" onClick={restart}>
              Start again
            </button>
            <button type="button" className="v-quiet" onClick={() => enter("atrium")}>
              Return to the Atrium
            </button>
          </div>
        </div>
      </div>

      <Folio left="Si · your guide" center="Four ages · one script" right="Nothing invented" />
    </WorldPage>
  );
}
