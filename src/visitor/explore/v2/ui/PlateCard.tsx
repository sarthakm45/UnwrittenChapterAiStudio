export interface PlateFocus {
  id: string;
  numeral: string;
  study: number;
  presentation: "wood" | "brass" | "stone";
  anchor: "memory-wall-high" | "memory-wall-low" | "freestanding" | "left-wall" | "right-wall" | "suspended" | "alcove";
  width: number;
  height: number;
}

const PRESENTATION: Record<PlateFocus["presentation"], string> = {
  wood: "Oak frame",
  brass: "Brass frame",
  stone: "Stone frame",
};

const MOUNT: Record<PlateFocus["anchor"], string> = {
  "memory-wall-high": "Wall · high hang",
  "memory-wall-low": "Wall · low hang",
  "left-wall": "Wall · eye line",
  "right-wall": "Wall · return",
  freestanding: "Freestanding",
  suspended: "Suspended",
  alcove: "Alcove shelf",
};

/*
  A physical caption card, not a modal. It sits beside the room, leaves the
  photograph visible, and never invents a title, date, place or person.
*/
export function PlateCard({
  plate,
  onClose,
  onPrev,
  onNext,
}: {
  plate: PlateFocus;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <aside
      className="vx-card"
      data-side={plate.anchor === "right-wall" || plate.anchor === "alcove" ? "left" : "right"}
      aria-label={`Development plate ${plate.numeral}`}
    >
      <div className="vx-card-top">
        <span className="vx-card-tag">Development plate</span>
        <button type="button" className="vx-card-close" onClick={onClose} aria-label="Step back from the photograph">
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="vx-card-head">
        <span className="vx-card-numeral" aria-hidden="true">
          {plate.numeral}
        </span>
        <div>
          <p className="vx-card-title">Neutral study</p>
          <p className="vx-card-sub">Procedural light study · no caption</p>
        </div>
      </div>
      <dl className="vx-card-meta">
        <div>
          <dt>Presentation</dt>
          <dd>{PRESENTATION[plate.presentation]}</dd>
        </div>
        <div>
          <dt>Mount</dt>
          <dd>{MOUNT[plate.anchor]}</dd>
        </div>
      </dl>
      <p className="vx-card-note">
        A development object. It is not a real photograph, memory, person, place or date.
      </p>
      <div className="vx-card-actions">
        <button type="button" onClick={onPrev}>
          <span aria-hidden="true">←</span> Previous
        </button>
        <button type="button" onClick={onClose}>
          Back to the room <span className="vx-key" aria-hidden="true">Esc</span>
        </button>
        <button type="button" onClick={onNext}>
          Next <span aria-hidden="true">→</span>
        </button>
      </div>
    </aside>
  );
}
