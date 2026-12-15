import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  ANATOMY_ORGANS,
  ANATOMY_SYSTEMS,
  organsForSystem,
  type AnatomySystemId,
  type AnatomyView,
} from "@/data/academy/v2/anatomy";
import { academy2Lesson } from "@/data/academy/v2";
import { Chip, Empty, label, tx, type Lang } from "./ui";
import { MedicalArt, artTopicForOrgan } from "./MedicalArt";

interface Props {
  lang: Lang;
  onOpenLesson: (lessonId: string) => void;
}

/**
 * A simple, non-graphic anatomy explorer: one silhouette, one view at a time,
 * markers that state what the organ does and when to worry. No procedure,
 * needle, wound or explicit imagery is drawn anywhere.
 */
export function AnatomyView({ lang, onOpenLesson }: Props) {
  const [system, setSystem] = useState<AnatomySystemId | "all">("all");
  const [view, setView] = useState<AnatomyView>("front");
  const [selectedId, setSelectedId] = useState<string>("heart");

  const visible = useMemo(
    () => organsForSystem(system).filter((organ) => organ.view === view),
    [system, view],
  );
  const selected = ANATOMY_ORGANS.find((organ) => organ.id === selectedId) ?? visible[0] ?? ANATOMY_ORGANS[0];
  const lesson = selected.lessonId ? academy2Lesson(selected.lessonId) : undefined;

  return (
    <div className="ac2-anatomy">
      <header className="ac2-page-head">
        <h1>{label(lang, "anatomy")}</h1>
        <p className="ac2-hint">{label(lang, "selectOrganHint")}</p>
      </header>

      <div className="ac2-filters" role="group" aria-label={label(lang, "allSystems")}>
        <button type="button" aria-pressed={system === "all"} onClick={() => setSystem("all")}>
          {label(lang, "allSystems")}
        </button>
        {ANATOMY_SYSTEMS.map((row) => (
          <button
            key={row.id}
            type="button"
            aria-pressed={system === row.id}
            onClick={() => {
              setSystem(row.id);
              const first = organsForSystem(row.id).find((organ) => organ.view === view);
              if (first) setSelectedId(first.id);
            }}
          >
            {tx(lang, row.title)}
          </button>
        ))}
      </div>

      <div className="ac2-anatomy-layout">
        <div className="ac2-anatomy-figure">
          <div className="ac2-view-toggle" role="group" aria-label={label(lang, "selectOrgan")}>
            <button type="button" aria-pressed={view === "front"} onClick={() => setView("front")}>
              {label(lang, "frontView")}
            </button>
            <button type="button" aria-pressed={view === "back"} onClick={() => setView("back")}>
              {label(lang, "backView")}
            </button>
          </div>

          <div className="ac2-figure-box">
            <BodyOutline view={view} />
            {visible.map((organ) => (
              <button
                key={organ.id}
                type="button"
                className="ac2-marker"
                style={{ left: `${organ.x}%`, top: `${organ.y}%` }}
                data-size={organ.size}
                data-selected={organ.id === selected.id || undefined}
                aria-pressed={organ.id === selected.id}
                aria-label={tx(lang, organ.name)}
                onClick={() => setSelectedId(organ.id)}
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="ac2-hint">
            {visible.length === 0
              ? lang === "hi"
                ? "इस दृश्य में इस तंत्र का कोई अंग नहीं है। दूसरा दृश्य देखें।"
                : "No organ of this system is on this view. Try the other view."
              : `${visible.length} ${lang === "hi" ? "अंग" : "organs"}`}
          </p>
          {/* Markers can sit close together on a real body outline, so every
              organ is also reachable by name. This is the keyboard and
              small-screen path, and it never depends on hitting a dot. */}
          {visible.length > 0 && (
            <div className="ac2-organ-list" role="group" aria-label={label(lang, "organList")}>
              {visible.map((organ) => (
                <button
                  key={organ.id}
                  type="button"
                  aria-pressed={organ.id === selected.id}
                  onClick={() => setSelectedId(organ.id)}
                >
                  {tx(lang, organ.name)}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="ac2-anatomy-detail">
          <div className="la-anatomy-art">
            <MedicalArt
              topic={artTopicForOrgan(selected.id, selected.system)}
              title={tx(lang, selected.name)}
            />
          </div>
          <div className="ac2-anatomy-detail-head">
            <h2>{tx(lang, selected.name)}</h2>
            <Chip tone="blue">
              {tx(lang, ANATOMY_SYSTEMS.find((row) => row.id === selected.system)?.title ?? { en: "", hi: "" })}
            </Chip>
          </div>

          <h3>{label(lang, "structure")}</h3>
          <p>{tx(lang, selected.structure)}</p>

          <h3>{label(lang, "functions")}</h3>
          <ul className="ac2-bullets">
            {selected.functions.map((item, index) => (
              <li key={index}>{tx(lang, item)}</li>
            ))}
          </ul>

          <h3>{label(lang, "conditions")}</h3>
          <ul className="ac2-bullets">
            {selected.diseases.map((item, index) => (
              <li key={index}>{tx(lang, item)}</li>
            ))}
          </ul>

          <h3>{label(lang, "warningSigns")}</h3>
          <ul className="ac2-bullets ac2-bullets-avoid">
            {selected.warnings.map((item, index) => (
              <li key={index}>{tx(lang, item)}</li>
            ))}
          </ul>

          {lesson ? (
            <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => onOpenLesson(lesson.id)}>
              {label(lang, "openLesson")}: {tx(lang, lesson.title)}{" "}
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          ) : (
            <p className="ac2-hint">{label(lang, "notYet")}</p>
          )}

          <p className="ac2-hint">{label(lang, "educationalOnly")}</p>
        </div>
      </div>

      {system !== "all" && (
        <p className="ac2-hint">
          {tx(lang, ANATOMY_SYSTEMS.find((row) => row.id === system)?.description ?? { en: "", hi: "" })}
        </p>
      )}

      {ANATOMY_ORGANS.length === 0 && <Empty>{label(lang, "selectOrganHint")}</Empty>}
    </div>
  );
}
function BodyOutline({ view }: { view: AnatomyView }) {
  return (
    <svg
      className="ac2-body"
      viewBox="0 0 200 400"
      role="img"
      aria-label={view === "front" ? "Front body outline" : "Back body outline"}
    >
      <g className="ac2-body-shape">
        <circle cx="100" cy="42" r="26" />
        <path d="M100 68 C74 68 64 84 62 104 L54 176 C52 190 60 196 68 190 L78 148 L78 236 L74 320 C72 336 84 342 92 328 L100 268 L108 328 C116 342 128 336 126 320 L122 236 L122 148 L132 190 C140 196 148 190 146 176 L138 104 C136 84 126 68 100 68 Z" />
        <path d="M62 108 L40 190 C36 202 30 214 26 224" className="ac2-body-limb" />
        <path d="M138 108 L160 190 C164 202 170 214 174 224" className="ac2-body-limb" />
      </g>
      {view === "back" && (
        <path d="M100 78 L100 250" className="ac2-body-spine" aria-hidden="true" />
      )}
    </svg>
  );
}
