import { useWorld } from "../navigation/WorldProvider";
import { ChapterPlayer } from "../chapter/ChapterPlayer";

/*
  Wrapper around the chapter film. The heading exists for focus management and
  screen readers; the film itself is the original eight scenes.
*/
export function ChapterWorld() {
  const { node } = useWorld();
  const startScene = Number(node ?? 0);

  return (
    <div className="v-scroll">
      <h1 className="v-sr" data-world-heading tabIndex={-1}>
        Chapter 01 — First Glimpse
      </h1>
      <ChapterPlayer startScene={Number.isFinite(startScene) ? startScene : 0} />
    </div>
  );
}
