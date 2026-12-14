import type { CSSProperties } from "react";

/*
  Cat placeholder.

  No approved ginger-cat asset exists in the repository yet, so this is an
  explicit stand-in: a quiet, hand-drawn silhouette resting at the edge of the
  room. It never speaks, never blocks a plate and never claims to be final art.
  The full walk / follow / play behaviour waits for an approved rig.
*/

export function CatPresence({ lite, compact }: { lite: boolean; compact: boolean }) {
  const style: CSSProperties = {
    transform: compact
      ? "translate3d(calc(-50% - 100px), calc(-50% + 230px), -420px) rotateY(-8deg) rotateZ(2deg) scale(1.02)"
      : "translate3d(calc(-50% + 700px), calc(-50% + 270px), -900px) rotateY(-8deg) rotateZ(2deg) scale(1.2)",
  };

  return (
    <div
      className="v-exp-cat"
      style={style}
      data-lite={lite}
      role="img"
      aria-label="A ginger cat resting at the edge of the room. Placeholder illustration; approved character art is pending."
    >
      <svg viewBox="0 0 220 230" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="v-cat-fur" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d08745" />
            <stop offset="0.6" stopColor="#b9652f" />
            <stop offset="1" stopColor="#8a4526" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="214" rx="72" ry="9" fill="#0b0908" opacity="0.5" />
        <path
          d="M62 206c-4-45 7-76 30-87 22-11 49-7 67 11 14 14 17 38 9 76-3 13-21 17-53 17-33 0-50-4-53-17Z"
          fill="url(#v-cat-fur)"
        />
        <path
          d="M80 120c-8-27-3-52 9-66 8-10 18-17 30-18 14 0 25 10 31 24 7 16 8 38 2 60-15 8-48 9-72 0Z"
          fill="url(#v-cat-fur)"
        />
        <path d="M85 66 78 31l27 23Z" fill="#b9652f" />
        <path d="M126 55 148 26l5 39Z" fill="#b9652f" />
        <path d="M88 63 84 42l17 15Z" fill="#6f3724" opacity="0.55" />
        <path d="M131 55 144 38l3 24Z" fill="#6f3724" opacity="0.55" />
        <path
          d="M119 97c8-13 26-14 34-4"
          fill="none"
          stroke="#3a1f16"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M86 104c-7 8-7 17 0 23"
          fill="none"
          stroke="#3a1f16"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          className="v-exp-cat-tail"
          d="M154 112c31 5 46 28 31 49-11 16-32 20-45 13-7-4-7-12 1-14 10-2 20-5 24-12 6-10-1-21-16-25Z"
          fill="url(#v-cat-fur)"
        />
        <g stroke="#7b3d23" strokeWidth="5" strokeLinecap="round" opacity="0.55">
          <path d="M78 139c13 4 23 4 34 0" />
          <path d="M76 157c13 4 24 4 36 0" />
          <path d="M75 176c13 4 24 4 36 0" />
          <path d="M134 139c12 4 22 4 32 0" />
        </g>
        <path d="M96 113c3-2 6-2 9 0" fill="none" stroke="#2b1710" strokeWidth="3" strokeLinecap="round" />
        <path d="M127 112c3-2 6-2 9 0" fill="none" stroke="#2b1710" strokeWidth="3" strokeLinecap="round" />
        <path d="M112 119l-3 5h7Z" fill="#4e271a" />
      </svg>
      <span className="v-exp-cat-note">cat · placeholder</span>
    </div>
  );
}
