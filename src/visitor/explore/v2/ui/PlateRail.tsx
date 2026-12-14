import type { MockPlateV2 } from "../mockContent";

/*
  The rail is the accessible, discrete way through a continuous room. It is a
  set of stations, not a thumbnail grid: the camera still does the travelling.
*/
export function PlateRail({
  plates,
  activeId,
  focusedId,
  progress,
  onSelect,
  onWalk,
}: {
  plates: readonly MockPlateV2[];
  activeId: string;
  focusedId: string | null;
  progress: number;
  onSelect: (plate: MockPlateV2) => void;
  onWalk: (direction: 1 | -1) => void;
}) {
  return (
    <nav className="vx-rail" aria-label="Photographs in the room">
      <button type="button" className="vx-rail-step" onClick={() => onWalk(-1)} aria-label="Walk backwards through the room">
        ←
      </button>
      <div className="vx-rail-track">
        <span className="vx-rail-line" aria-hidden="true">
          <span className="vx-rail-line-fill" style={{ transform: `scaleX(${progress})` }} />
        </span>
        <ol>
          {plates.map((plate) => {
            const current = focusedId ? focusedId === plate.id : activeId === plate.id;
            return (
              <li key={plate.id}>
                <button
                  type="button"
                  className="vx-rail-btn"
                  data-current={current}
                  data-open={focusedId === plate.id}
                  aria-current={current ? "true" : undefined}
                  aria-label={`Step toward development plate ${plate.numeral}`}
                  onClick={() => onSelect(plate)}
                >
                  <span>{plate.numeral}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <button type="button" className="vx-rail-step" onClick={() => onWalk(1)} aria-label="Walk forwards through the room">
        →
      </button>
    </nav>
  );
}
