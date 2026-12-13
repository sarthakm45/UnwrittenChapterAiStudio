import { useEffect, useState } from "react";
import { usePorts } from "../integration/ports";
import { useWorld } from "../navigation/WorldProvider";
import { Kicker } from "../design/primitives";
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
    <main className="v-scroll" aria-label="Si">
      <div className="v-si-world">
        <header className="v-si-head">
          <Kicker gold>Your guide</Kicker>
          <h1 className="v-display" data-world-heading tabIndex={-1}>
            Si<span className="v-accent">.</span>
          </h1>
          <p className="v-lede">
            Part guide, part very curious companion. Her replies are scripted for now — and she
            never makes anything up about the story.
          </p>
        </header>

        <div className="v-si-grid">
          <div className="v-si-stage">
            <div className="v-si-portrait">
              <SiCharacter
                age={age}
                mood={line.mood}
                look={line.look}
                className="v-si-portrait-svg"
              />
            </div>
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
            <p className="v-kicker v-si-count">
              Line {Math.min(step + 1, SI_LINES.length)} / {SI_LINES.length}
            </p>
            <blockquote className="serif v-si-line">{line.text}</blockquote>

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
      </div>
    </main>
  );
}
