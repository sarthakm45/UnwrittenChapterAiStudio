import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MockExplorePlate } from "./mockWall";

/*
  The selected plate is an inspection state, not a second gallery. It shows the
  same mock image at a readable size with no invented title, date or place.
  Escape is captured here before the world controller sees it, so closing the
  plate never means leaving Explore.
*/

export function SelectedPlate({
  plate,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  plate: MockExplorePlate | null;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const open = plate !== null;

  useEffect(() => {
    if (!open) return;
    const focus = window.setTimeout(() => closeRef.current?.focus(), 30);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = [...panel.querySelectorAll<HTMLElement>("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])")];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.clearTimeout(focus);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {plate ? (
        <motion.div
          className="v-exp-focus"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            className="v-exp-focus-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="v-exp-focus-title"
            aria-describedby="v-exp-focus-note"
            initial={{ opacity: 0, y: 26, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.42, ease: [0.2, 0.7, 0.2, 1] }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="v-exp-focus-head">
              <div>
                <p className="v-kicker">Development plate {String(index + 1).padStart(2, "0")}</p>
                <h2 className="v-exp-focus-title" id="v-exp-focus-title">
                  Plate {String(index + 1).padStart(2, "0")}
                </h2>
              </div>
              <button ref={closeRef} type="button" className="v-exp-focus-close" onClick={onClose}>
                Return to the room
              </button>
            </div>

            <figure className="v-exp-focus-figure">
              <div className="v-exp-focus-image">
                <img src={plate.src} alt={plate.alt} draggable={false} />
              </div>
              <figcaption className="v-exp-focus-cap">
                <span className="v-exp-mock-badge">Mock · not a real memory</span>
                <span>{plate.depth} depth</span>
                <span>{plate.frame} frame</span>
              </figcaption>
            </figure>

            <p className="v-exp-focus-note" id="v-exp-focus-note">
              This is a generated development plate. No caption, date, place or person has been
              assigned, because none has been approved.
            </p>

            <div className="v-exp-focus-nav">
              <button type="button" onClick={onPrev} aria-label="Inspect previous development plate">
                ← Previous
              </button>
              <span className="v-exp-focus-count">
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <button type="button" onClick={onNext} aria-label="Inspect next development plate">
                Next →
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
