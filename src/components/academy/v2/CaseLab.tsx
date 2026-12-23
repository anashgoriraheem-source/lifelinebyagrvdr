import { useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { ACADEMY_CASES, type AcademyCase } from "@/data/academy/v3/cases";
import { academy2Lesson } from "@/data/academy/v2";
import { Chip, label, tx, type Lang } from "./ui";

/**
 * Branching case-study player. Practice only: choosing options writes no
 * XP, streak, attempts or progress anywhere. Emergency cases carry tel:112
 * and Emergency Mode links in the debrief; nothing here dials automatically.
 */

interface Props {
  lang: Lang;
  onOpenLesson: (lessonId: string) => void;
  onOpenEmergency: () => void;
}

export function CaseLab({ lang, onOpenLesson, onOpenEmergency }: Props) {
  const [caseId, setCaseId] = useState<string | null>(null);
  const active = ACADEMY_CASES.find((c) => c.id === caseId) ?? null;

  return (
    <div className="la3-cases">
      <header className="ac2-page-head">
        <h1>{label(lang, "caseLab")}</h1>
        <p className="ac2-hint">{label(lang, "caseIntro")}</p>
      </header>

      {!active ? (
        <ul className="la3-case-list">
          {ACADEMY_CASES.map((c) => (
            <li key={c.id}>
              <button type="button" className="la3-case-card" onClick={() => setCaseId(c.id)}>
                <span className="la3-case-title">{tx(lang, c.title)}</span>
                <span className="la3-case-intro">{tx(lang, c.intro)}</span>
                <span className="la3-case-meta">
                  {c.emergency && <Chip tone="red">{label(lang, "emergencyTitle")}</Chip>}
                  <Chip tone="neutral">
                    {c.decisions.length} {lang === "hi" ? "निर्णय" : "decisions"}
                  </Chip>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <CasePlayer
          key={active.id}
          lang={lang}
          academyCase={active}
          onOpenLesson={onOpenLesson}
          onOpenEmergency={onOpenEmergency}
          onExit={() => setCaseId(null)}
        />
      )}
    </div>
  );
}

function CasePlayer({
  lang,
  academyCase,
  onOpenLesson,
  onOpenEmergency,
  onExit,
}: {
  lang: Lang;
  academyCase: AcademyCase;
  onOpenLesson: (lessonId: string) => void;
  onOpenEmergency: () => void;
  onExit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [firstTrySafe, setFirstTrySafe] = useState(0);
  const [attempted, setAttempted] = useState(false);
  const [finished, setFinished] = useState(false);

  const decision = academyCase.decisions[index];
  const chosenOption = chosen === null ? null : decision.options[chosen];
  const lesson = academy2Lesson(academyCase.lessonId);

  const choose = (optionIndex: number) => {
    if (!attempted) {
      setAttempted(true);
      if (decision.options[optionIndex].safe) setFirstTrySafe((value) => value + 1);
    }
    setChosen(optionIndex);
  };

  const advance = () => {
    if (index >= academyCase.decisions.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setChosen(null);
    setAttempted(false);
  };

  const restart = () => {
    setIndex(0);
    setChosen(null);
    setFirstTrySafe(0);
    setAttempted(false);
    setFinished(false);
  };

  if (finished) {
    return (
      <section className="la3-case-player">
        <h2>{tx(lang, academyCase.title)}</h2>
        <p className="la3-case-score" aria-live="polite">
          {firstTrySafe}/{academyCase.decisions.length}{" "}
          {lang === "hi" ? "सुरक्षित चुनाव पहली कोशिश में" : "safe choices on the first try"}
        </p>
        <p>{tx(lang, academyCase.debrief)}</p>
        <h3>{label(lang, "caseProfessionalNext")}</h3>
        <p>{tx(lang, academyCase.professionalNext)}</p>
        {academyCase.emergency && (
          <div className="la3-emergency-note" role="note">
            <strong>{label(lang, "emergencyTitle")}</strong>
            <p>{label(lang, "emergencyBody")}</p>
            <div className="la3-emergency-actions">
              <a className="ac2-btn ac2-btn-danger" href="tel:112">
                {label(lang, "call112")}
              </a>
              <button type="button" className="ac2-btn" onClick={onOpenEmergency}>
                {label(lang, "emergencyNow")}
              </button>
            </div>
          </div>
        )}
        <div className="la3-button-row">
          {lesson && (
            <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => onOpenLesson(lesson.id)}>
              {label(lang, "caseOpenLesson")}: {tx(lang, lesson.title)} <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          )}
          <button type="button" className="ac2-btn" onClick={restart}>
            <RotateCcw aria-hidden="true" className="size-4" /> {label(lang, "caseRestart")}
          </button>
          <button type="button" className="ac2-btn" onClick={onExit}>
            {label(lang, "caseLab")}
          </button>
        </div>
        <p className="ac2-hint">{label(lang, "practiceOnlyNote")}</p>
      </section>
    );
  }

  return (
    <section className="la3-case-player">
      <h2>{tx(lang, academyCase.title)}</h2>
      <p>{tx(lang, academyCase.intro)}</p>
      <p className="ac2-hint">
        {index + 1}/{academyCase.decisions.length} · {label(lang, "caseSafeChoice")}
      </p>
      <h3>{tx(lang, decision.prompt)}</h3>
      <div className="la3-case-options">
        {decision.options.map((option, optionIndex) => (
          <button
            key={optionIndex}
            type="button"
            className="la3-case-option"
            aria-pressed={chosen === optionIndex || undefined}
            data-chosen={chosen === optionIndex || undefined}
            data-safe={choseSafe(chosen, optionIndex, option.safe) || undefined}
            onClick={() => choose(optionIndex)}
          >
            <span>{tx(lang, option.text)}</span>
            {chosen === optionIndex &&
              (option.safe ? (
                <CheckCircle2 aria-hidden="true" className="size-4" />
              ) : (
                <XCircle aria-hidden="true" className="size-4" />
              ))}
          </button>
        ))}
      </div>

      {chosenOption && (
        <div className={`la3-case-feedback ${chosenOption.safe ? "is-safe" : "is-unsafe"}`} aria-live="polite">
          <strong>
            {chosenOption.safe ? (
              <>
                <CheckCircle2 aria-hidden="true" className="size-4" /> {label(lang, "caseSafeChoice")}
              </>
            ) : (
              <>
                <XCircle aria-hidden="true" className="size-4" /> {label(lang, "caseTryAgain")}
              </>
            )}
          </strong>
          <p>{tx(lang, chosenOption.feedback)}</p>
          {chosenOption.safe && (
            <button type="button" className="ac2-btn ac2-btn-primary" onClick={advance}>
              {index >= academyCase.decisions.length - 1 ? label(lang, "caseSeeDebrief") : label(lang, "caseNextDecision")}{" "}
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function choseSafe(chosen: number | null, optionIndex: number, safe: boolean): boolean {
  return chosen !== null && chosen === optionIndex && safe;
}
