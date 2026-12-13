import type { ReactNode } from "react";

/* Small editorial primitives. Deliberately few, and deliberately wordless. */

export function Kicker({ children, gold = false }: { children: ReactNode; gold?: boolean }) {
  return <span className={gold ? "v-kicker v-kicker--gold" : "v-kicker"}>{children}</span>;
}

export function Caption({ children }: { children: ReactNode }) {
  return <span className="v-caption">{children}</span>;
}

export function StageStamp({ stage }: { stage: string }) {
  return <span className="v-stamp">In preparation · {stage}</span>;
}
