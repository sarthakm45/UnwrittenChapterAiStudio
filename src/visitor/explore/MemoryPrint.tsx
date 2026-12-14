import type { CSSProperties } from "react";
import type { MockExplorePlate } from "./mockWall";

export function plateTransform(
  transform: MockExplorePlate["transform"],
  zOffset = 0,
): string {
  return `translate3d(calc(-50% + ${transform.x}px), calc(-50% + ${transform.y}px), ${transform.z + zOffset}px) rotateY(${transform.rotateY}deg) rotateZ(${transform.rotateZ}deg) scale(${transform.scale})`;
}

export function MemoryPrint({
  plate,
  index,
  total,
  transform,
  activated,
  onSelect,
}: {
  plate: MockExplorePlate;
  index: number;
  total: number;
  transform: MockExplorePlate["transform"];
  activated: boolean;
  onSelect: (plate: MockExplorePlate, trigger: HTMLElement) => void;
}) {
  const n = String(index + 1).padStart(2, "0");
  const style: CSSProperties = {
    transform: plateTransform(transform),
    aspectRatio: `${plate.width} / ${plate.height}`,
  };

  return (
    <button
      type="button"
      className={`v-exp-plane v-exp-plane--${plate.width >= plate.height ? "wide" : "tall"} v-exp-plane--${plate.placement}`}
      style={style}
      data-depth={plate.depth}
      data-plate={plate.id}
      data-mock="true"
      onClick={(event) => onSelect(plate, event.currentTarget)}
      aria-label={`Inspect development plate ${n} of ${String(total).padStart(2, "0")}. ${plate.alt}`}
    >
      <span className="v-exp-print" data-frame={plate.frame}>
        <span className="v-exp-print-image">
          {activated ? (
            <img
              src={plate.src}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          ) : (
            <span className="v-exp-print-wait" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
        </span>
        <span className="v-exp-print-meta">
          <span className="v-exp-print-no">{n}</span>
          <span className="v-exp-print-label">Dev plate</span>
        </span>
      </span>
      <span className="v-exp-print-glow" aria-hidden="true" />
    </button>
  );
}
