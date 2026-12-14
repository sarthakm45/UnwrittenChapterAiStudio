import { useState } from "react";
import { SiCharacter, type Age, type Mood } from "../../components/SiCharacter";

/*
  Si, present in the world.

  This is her existing handcrafted rig, framed as part of the page rather than
  a floating control. She reacts to a pointer or keyboard focus at most, and
  never speaks here — her lines live in the Si room.
*/
export function SiPresence({
  age = 3,
  className = "",
  label = "Si AI, your guide",
}: {
  age?: Age;
  className?: string;
  label?: string;
}) {
  const [mood, setMood] = useState<Mood>("idle");
  const [look, setLook] = useState({ x: 0, y: 0 });

  return (
    <div
      className={`v-si-figure ${className}`}
      role="img"
      aria-label={label}
      onPointerEnter={() => {
        setMood("curious");
        setLook({ x: 0.4, y: -0.2 });
      }}
      onPointerLeave={() => {
        setMood("idle");
        setLook({ x: 0, y: 0 });
      }}
      onFocus={() => setMood("curious")}
      onBlur={() => setMood("idle")}
    >
      <SiCharacter age={age} mood={mood} look={look} className="v-si-svg" />
    </div>
  );
}
