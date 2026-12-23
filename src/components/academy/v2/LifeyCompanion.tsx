/**
 * Lifey's contextual line during a learning event.
 *
 * The character reacts in place wherever it is already drawn, but on a quiz or
 * a lesson result it can be far down the page. This small, dismissible card
 * carries the same reaction and one relevant sentence, so a correct answer, a
 * completed chapter or an unlocked level is visibly acknowledged without
 * adding a second character or changing each screen's own copy.
 *
 * It is not rendered in the instructional tone (emergency-preparedness view).
 */
import { useLifeyStage } from "./lifey/LifeyStage";
import { Lifey } from "./Lifey";
import { label, type Lang } from "./ui";

export function LifeyCompanion({ lang }: { lang: Lang }) {
  const stage = useLifeyStage();
  const reaction = stage?.reaction;
  if (!stage || stage.tone === "instructional" || !reaction?.line) return null;

  return (
    <div className="la-lifey-live" role="status" aria-live="polite" data-state={reaction.state}>
      <Lifey state={reaction.state} size={74} reactive={false} />
      <div className="la-lifey-live-copy">
        <span className="la-lifey-live-name">{label(lang, "lifeyName")}</span>
        <p>{lang === "hi" ? reaction.line.hi : reaction.line.en}</p>
      </div>
      <button
        type="button"
        className="la-lifey-live-close"
        onClick={stage.dismiss}
        aria-label={lang === "hi" ? "संदेश बंद करें" : "Dismiss message"}
      >
        ×
      </button>
    </div>
  );
}
