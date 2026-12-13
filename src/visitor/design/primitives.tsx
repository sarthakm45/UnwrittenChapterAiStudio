import type { ReactNode } from "react";

/*
  The visitor's editorial kit.

  Deliberately small and wordless: layout, hierarchy and a few rules. Every
  world composes from these so Story, Si, Settings, Explore and the Scrapbook
  can share one visual language without sharing one layout.
*/

export function Kicker({ children, gold = false }: { children: ReactNode; gold?: boolean }) {
  return <span className={gold ? "v-kicker v-kicker--gold" : "v-kicker"}>{children}</span>;
}

export function Caption({ children }: { children: ReactNode }) {
  return <span className="v-caption">{children}</span>;
}

export function StageStamp({ stage }: { stage: string }) {
  return <span className="v-stamp">In preparation · {stage}</span>;
}

/** The scrollable stage every world sits inside. */
export function WorldPage({
  label,
  children,
  narrow = false,
  className,
}: {
  label: string;
  children: ReactNode;
  narrow?: boolean;
  className?: string;
}) {
  return (
    <main className="v-scroll" aria-label={label}>
      <div className={["v-page", narrow ? "v-page--narrow" : "", className ?? ""].filter(Boolean).join(" ")}>
        {children}
      </div>
    </main>
  );
}

/** Masthead rule, display title, deck and optional meta line. */
export function PageHeader({
  kicker,
  title,
  deck,
  meta,
  aside,
  className,
}: {
  kicker: ReactNode;
  title: ReactNode;
  deck?: ReactNode;
  meta?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <header className={["v-page-head", className ?? ""].filter(Boolean).join(" ")}>
      <div className="v-page-rule">
        <Kicker gold>{kicker}</Kicker>
        {aside ? <Kicker>{aside}</Kicker> : <span aria-hidden="true" />}
      </div>
      <h1 className="v-display v-page-title" data-world-heading tabIndex={-1}>
        {title}
      </h1>
      {deck ? <p className="v-lede v-page-deck">{deck}</p> : null}
      {meta ? <div className="v-page-meta">{meta}</div> : null}
    </header>
  );
}

/** A numbered editorial section: numeral, title, ruled body. */
export function Section({
  no,
  title,
  aside,
  children,
  className,
  bodyClassName,
}: {
  no: ReactNode;
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={["v-section", className ?? ""].filter(Boolean).join(" ")}>
      <div className="v-section-head">
        <span className="v-section-no">{no}</span>
        <h2 className="v-section-title">{title}</h2>
        {aside ? <span className="v-section-aside">{aside}</span> : null}
      </div>
      <div className={["v-section-body", bodyClassName ?? ""].filter(Boolean).join(" ")}>{children}</div>
    </section>
  );
}

/** A large serif quote, used for Si's scripted lines. */
export function PullQuote({
  children,
  cite,
  textClassName,
  className,
}: {
  children: ReactNode;
  cite?: ReactNode;
  textClassName?: string;
  className?: string;
}) {
  return (
    <figure className={["v-quote", className ?? ""].filter(Boolean).join(" ")}>
      <blockquote className={["v-quote-text", textClassName ?? ""].filter(Boolean).join(" ")}>
        {children}
      </blockquote>
      {cite ? <figcaption className="v-quote-cite">{cite}</figcaption> : null}
    </figure>
  );
}

/** Clearly marked development copy. Never used for approved story content. */
export function DraftNote({ children, label = "Draft · development note" }: { children: ReactNode; label?: string }) {
  return (
    <aside className="v-draft-note">
      <span className="v-draft-note-label">{label}</span>
      <p>{children}</p>
    </aside>
  );
}

/** Closing rule + three-part page folio. */
export function Folio({ left, center, right }: { left: ReactNode; center?: ReactNode; right?: ReactNode }) {
  return (
    <footer className="v-folio">
      <Kicker>{left}</Kicker>
      {center ? <Kicker>{center}</Kicker> : null}
      {right ? <Kicker>{right}</Kicker> : null}
    </footer>
  );
}
