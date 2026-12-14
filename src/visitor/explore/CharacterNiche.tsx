/*
  SS and SM have no approved character art in this repository yet. Rather than
  inventing a design, Explore holds two lit architectural niches with their
  initials. These are explicitly placeholders, not portraits or avatars.
*/

export function CharacterNiche({
  initial,
  name,
  side,
}: {
  initial: string;
  name: string;
  side: "left" | "right";
}) {
  return (
    <figure className={`v-exp-niche v-exp-niche--${side}`} aria-label={`${name} presence placeholder. Approved character art is pending.`}>
      <div className="v-exp-niche-arch" aria-hidden="true">
        <span className="v-exp-niche-glow" />
        <span className="v-exp-niche-rule" />
      </div>
      <figcaption className="v-exp-niche-cap">
        <span className="v-exp-niche-initial">{initial}</span>
        <span className="v-exp-niche-note">presence · art pending</span>
        <span className="v-sr">{name} character placeholder</span>
      </figcaption>
    </figure>
  );
}
