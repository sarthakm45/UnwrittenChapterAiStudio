import { useCallback, useEffect, useRef, useState } from "react";

/*
  A deliberately small camera.

  CSS 3D does the projection; this hook only owns one scalar — progress through
  the room — plus a damped pointer offset for parallax. Wheel, touch, keyboard
  and the plate rail all write to the same target, so every input is reversible
  and none of them can jump the camera.
*/

const TRAVEL_PX = 640;

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export interface ExploreCamera {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  worldRef: React.RefObject<HTMLDivElement | null>;
  progress: number;
  goTo: (value: number) => void;
}

export function useExploreCamera({
  stops,
  locked,
  reducedMotion,
  lite,
}: {
  stops: readonly number[];
  locked: boolean;
  reducedMotion: boolean;
  lite: boolean;
}): ExploreCamera {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const shownRef = useRef(0);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });
  const touchRef = useRef<{ y: number } | null>(null);
  const frameRef = useRef<number | null>(null);
  const lockedRef = useRef(locked);
  const stopsRef = useRef(stops);
  const [progress, setProgress] = useState(0);

  lockedRef.current = locked;
  stopsRef.current = stops;

  const goTo = useCallback((value: number) => {
    targetRef.current = clamp(value);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const world = worldRef.current;
    if (!viewport || !world) return;

    const motionEnabled = !reducedMotion && !lite;

    const tick = () => {
      const ease = reducedMotion ? 1 : 0.085;
      currentRef.current += (targetRef.current - currentRef.current) * ease;
      if (Math.abs(targetRef.current - currentRef.current) < 0.0004) {
        currentRef.current = targetRef.current;
      }

      pointerCurrent.current.x += (pointerTarget.current.x - pointerCurrent.current.x) * 0.07;
      pointerCurrent.current.y += (pointerTarget.current.y - pointerCurrent.current.y) * 0.07;

      const px = motionEnabled ? pointerCurrent.current.x : 0;
      const py = motionEnabled ? pointerCurrent.current.y : 0;
      const travel = currentRef.current * TRAVEL_PX;
      world.style.transform = `translate3d(${(-px * 12).toFixed(2)}px, ${(-py * 7).toFixed(2)}px, ${travel.toFixed(2)}px) rotateX(${(-py * 1.4).toFixed(3)}deg) rotateY(${(px * 2.2).toFixed(3)}deg)`;

      if (Math.abs(currentRef.current - shownRef.current) > 0.004) {
        shownRef.current = currentRef.current;
        setProgress(currentRef.current);
      }

      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);

    const onWheel = (event: WheelEvent) => {
      if (lockedRef.current) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
      targetRef.current = clamp(targetRef.current + (event.deltaY * unit) / 2600);
    };

    const onTouchStart = (event: TouchEvent) => {
      if (lockedRef.current) return;
      const touch = event.touches[0];
      if (event.touches.length !== 1 || !touch) return;
      touchRef.current = { y: touch.clientY };
    };

    const onTouchMove = (event: TouchEvent) => {
      if (lockedRef.current) return;
      const touch = event.touches[0];
      if (!touch || !touchRef.current || event.touches.length !== 1) return;
      const delta = touchRef.current.y - touch.clientY;
      if (Math.abs(delta) < 2) return;
      event.preventDefault();
      targetRef.current = clamp(targetRef.current + delta / (viewport.clientHeight * 0.9));
      touchRef.current = { y: touch.clientY };
    };

    const onTouchEnd = () => {
      touchRef.current = null;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!motionEnabled || lockedRef.current) return;
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pointerTarget.current.x = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
      pointerTarget.current.y = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };

    const onPointerLeave = () => {
      pointerTarget.current.x = 0;
      pointerTarget.current.y = 0;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (lockedRef.current) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target !== document.body && !target.closest(".v-explore")) return;

      const step = 0.075;
      let next: number | null = null;
      if (event.key === "ArrowDown" || event.key === "PageDown") next = targetRef.current + step;
      else if (event.key === "ArrowUp" || event.key === "PageUp") next = targetRef.current - step;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = 1;
      else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const ordered = [...stopsRef.current].sort((a, b) => a - b);
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const anchor = targetRef.current + direction * 0.015;
        next =
          direction > 0
            ? (ordered.find((value) => value > anchor) ?? ordered[ordered.length - 1] ?? 1)
            : ([...ordered].reverse().find((value) => value < anchor) ?? ordered[0] ?? 0);
      }

      if (next === null) return;
      event.preventDefault();
      targetRef.current = clamp(next);
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchmove", onTouchMove, { passive: false });
    viewport.addEventListener("touchend", onTouchEnd, { passive: true });
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      viewport.removeEventListener("wheel", onWheel);
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchmove", onTouchMove);
      viewport.removeEventListener("touchend", onTouchEnd);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lite, reducedMotion]);

  return { viewportRef, worldRef, progress, goTo };
}
