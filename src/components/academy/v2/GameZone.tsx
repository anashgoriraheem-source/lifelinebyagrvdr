import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, RefreshCw, Swords, X } from "lucide-react";
import type { Bi, QuizQuestion } from "@/data/academy";
import { ACADEMY_LESSONS } from "@/data/academy";
import {
  ANATOMY_ORGANS,
  ANATOMY_SYSTEMS,
  ANATOMY_SYSTEM_INDEX,
  type AnatomySystemId,
} from "@/data/academy/v2/anatomy";
import { autoGradedQuestions, gradeQuestion } from "@/lib/academyAssessment";
import { MedicalArt, type ArtTopic } from "./MedicalArt";
import { Lifey } from "./Lifey";
import { useLifeyCue } from "./lifey/LifeyStage";
import { label, tx, type Lang } from "./ui";

/**
 * Game Zone: five practice games over real academy content.
 *
 * Everything is drawn from the published curriculum and anatomy data — no
 * generated questions, no invented facts. The games are practice only: they
 * never write XP, streaks or saved progress, and the panel says so. The two
 * "explore" cards lead to the real practice route and the anatomy explorer.
 */

type GameId = "blitz" | "organs" | "mystery" | "anatomy" | "emergency";

interface Props {
  lang: Lang;
  onNavigate: (view: "anatomy") => void;
}

const EMERGENCY_LESSONS = new Set([
  "heart-attack-angina",
  "stroke",
  "asthma",
  "sepsis",
  "seizures",
  "cpr-choking",
  "severe-bleeding-burns",
  "emergency-recognition",
  "scenario-collapse",
  "poisoning",
  "severe-allergic-reaction",
]);

const OPTION_KINDS = new Set(["multiple-choice", "true-false", "scenario", "rapid-check"]);

function rotate<T>(items: T[], seed: string): T[] {
  let hash = 7;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) % 100_003;
  const copy = [...items];
  for (let cursor = copy.length - 1; cursor > 0; cursor -= 1) {
    hash = (hash * 1103515245 + 12345) % 2_147_483_648;
    const swap = hash % (cursor + 1);
    [copy[cursor], copy[swap]] = [copy[swap], copy[cursor]];
  }
  return copy;
}

function quizPool(emergencyOnly: boolean): QuizQuestion[] {
  const rows: QuizQuestion[] = [];
  for (const lesson of ACADEMY_LESSONS) {
    if (emergencyOnly && !EMERGENCY_LESSONS.has(lesson.id)) continue;
    for (const question of autoGradedQuestions(lesson)) {
      if (!OPTION_KINDS.has(question.kind)) continue;
      if (typeof question.answer !== "number" || !question.options || question.options.length < 2) continue;
      rows.push(question);
    }
  }
  return rows;
}

interface QuizState {
  pool: QuizQuestion[];
  index: number;
  chosen: number | null;
  correct: boolean | null;
  score: number;
  done: boolean;
}

const QUESTIONS_PER_ROUND = 5;

function startQuiz(pool: QuizQuestion[], round: number, seed: string): QuizState {
  return { pool: rotate(pool, `${seed}:${round}`).slice(0, QUESTIONS_PER_ROUND), index: 0, chosen: null, correct: null, score: 0, done: false };
}

interface OrganRound {
  organId: string;
  name: Bi;
  system: AnatomySystemId;
  options: AnatomySystemId[];
  chosen: AnatomySystemId | null;
}

function startOrgans(round: number): OrganRound[] {
  const source = rotate(ANATOMY_ORGANS, `organs:${round}`).slice(0, 5);
  return source.map((organ) => {
    const others = rotate(
      ANATOMY_SYSTEMS.filter((system) => system.id !== organ.system).map((system) => system.id),
      `${organ.id}:${round}`,
    ).slice(0, 3);
    const options = rotate([organ.system, ...others], `${organ.id}:opts:${round}`);
    return { organId: organ.id, name: organ.name, system: organ.system, options, chosen: null };
  });
}

const GAME_CARDS: Array<{
  id: GameId;
  tone: string;
  topic: ArtTopic;
  title: "gameBlitz" | "gameOrgans" | "gameMystery" | "gameAnatomy" | "gameEmergency";
  desc: "gameBlitzDesc" | "gameOrgansDesc" | "gameMysteryDesc" | "gameAnatomyDesc" | "gameEmergencyDesc";
}> = [
  { id: "blitz", tone: "crimson", topic: "brain", title: "gameBlitz", desc: "gameBlitzDesc" },
  { id: "organs", tone: "gold", topic: "body", title: "gameOrgans", desc: "gameOrgansDesc" },
  { id: "mystery", tone: "purple", topic: "firstaid", title: "gameMystery", desc: "gameMysteryDesc" },
  { id: "anatomy", tone: "orange", topic: "heart", title: "gameAnatomy", desc: "gameAnatomyDesc" },
  { id: "emergency", tone: "blue", topic: "emergency", title: "gameEmergency", desc: "gameEmergencyDesc" },
];

export function GameZone({ lang, onNavigate }: Props) {
  const [active, setActive] = useState<GameId | null>(null);
  const [round, setRound] = useState(0);
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [organs, setOrgans] = useState<OrganRound[] | null>(null);
  const [organIndex, setOrganIndex] = useState(0);
  const emitLifey = useLifeyCue();

  const L = (en: string, hi: string) => tx(lang, { en, hi });

  const normalPool = useMemo(() => quizPool(false), []);
  const emergencyPool = useMemo(() => quizPool(true), []);

  const openGame = (id: GameId) => {
    if (id === "mystery" || id === "anatomy") return;
    setRound(0);
    setActive(id);
    if (id === "organs") {
      setOrgans(startOrgans(0));
      setOrganIndex(0);
    } else {
      setQuiz(startQuiz(id === "emergency" ? emergencyPool : normalPool, 0, id));
    }
  };

  const close = () => {
    setActive(null);
    setQuiz(null);
    setOrgans(null);
  };

  const replay = () => {
    if (!active) return;
    const nextRound = round + 1;
    setRound(nextRound);
    if (active === "organs") {
      setOrgans(startOrgans(nextRound));
      setOrganIndex(0);
    } else {
      setQuiz(startQuiz(active === "emergency" ? emergencyPool : normalPool, nextRound, active));
    }
  };

  const answerQuiz = (option: number) => {
    if (!quiz || quiz.chosen !== null || quiz.done) return;
    const question = quiz.pool[quiz.index];
    const result = gradeQuestion(question, option);
    const correct = result.correct === true;
    setQuiz({
      ...quiz,
      chosen: option,
      correct,
      score: quiz.score + (correct ? 1 : 0),
    });
    emitLifey(correct ? "correct" : "incorrect");
  };

  const nextQuiz = () => {
    if (!quiz) return;
    if (quiz.index >= quiz.pool.length - 1) {
      setQuiz({ ...quiz, done: true });
    } else {
      setQuiz({ ...quiz, index: quiz.index + 1, chosen: null, correct: null });
    }
  };

  const answerOrgan = (choice: AnatomySystemId) => {
    if (!organs) return;
    const current = organs[organIndex];
    if (current.chosen) return;
    const next = [...organs];
    next[organIndex] = { ...current, chosen: choice };
    setOrgans(next);
    emitLifey(choice === current.system ? "correct" : "incorrect");
  };

  const nextOrgan = () => {
    if (!organs) return;
    if (organIndex >= organs.length - 1) {
      setOrganIndex(organs.length);
    } else {
      setOrganIndex(organIndex + 1);
    }
  };

  const activeQuestion = quiz && !quiz.done ? quiz.pool[quiz.index] : null;
  const currentOrgan = organs && organIndex < organs.length ? organs[organIndex] : null;
  const organScore = organs ? organs.filter((row) => row.chosen === row.system).length : 0;

  return (
    <section className="la-gamezone" aria-labelledby="la-gamezone-title">
      <header className="la-section-head">
        <div>
          <p className="la-eyebrow">
            <Swords aria-hidden="true" className="size-3.5" /> {L("PRACTISE", "अभ्यास")}
          </p>
          <h2 id="la-gamezone-title">{label(lang, "gameZone")}</h2>
          <p className="la-section-sub">{label(lang, "gameZoneSub")}</p>
        </div>
        <span className="la-gamezone-badge">
          <Lifey mood="encouraging" size={46} /> {label(lang, "lifeyGotThis")}
        </span>
      </header>

      <ul className="la-game-grid">
        {GAME_CARDS.map((card) => (
          <li key={card.id} className="la-game-card" data-tone={card.tone}>
            <div className="la-game-art">
              <MedicalArt topic={card.topic} />
            </div>
            <div className="la-game-copy">
              <h3>{label(lang, card.title)}</h3>
              <p>{label(lang, card.desc)}</p>
            </div>
            <div className="la-game-foot">
              {card.id === "mystery" ? (
                <Link to="/practice" className="la-btn la-btn-small la-btn-primary">
                  {label(lang, "playNow")} <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              ) : card.id === "anatomy" ? (
                <button type="button" className="la-btn la-btn-small la-btn-primary" onClick={() => onNavigate("anatomy")}>
                  {label(lang, "playNow")} <ArrowRight aria-hidden="true" className="size-3.5" />
                </button>
              ) : (
                <button type="button" className="la-btn la-btn-small la-btn-primary" onClick={() => openGame(card.id)}>
                  {label(lang, "playNow")} <ArrowRight aria-hidden="true" className="size-3.5" />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {active && (active === "blitz" || active === "emergency") && quiz && (
        <div className="la-game-panel" role="region" aria-label={label(lang, active === "blitz" ? "gameBlitz" : "gameEmergency")}>
          <header className="la-game-panel-head">
            <div>
              <p className="la-eyebrow">
                {label(lang, active === "blitz" ? "gameBlitz" : "gameEmergency")}
              </p>
              <h3>
                {quiz.done
                  ? label(lang, "blitzComplete")
                  : `${L("Question", "प्रश्न")} ${quiz.index + 1} / ${quiz.pool.length}`}
              </h3>
            </div>
            <button type="button" className="la-icon-btn" onClick={close} aria-label={label(lang, "closeGame")}>
              <X aria-hidden="true" className="size-4" />
            </button>
          </header>

          <ol className="la-game-dots" aria-label={L("Game progress", "खेल प्रगति")}>
            {quiz.pool.map((_, index) => (
              <li
                key={index}
                data-state={
                  index < quiz.index || quiz.done
                    ? "done"
                    : index === quiz.index
                      ? "active"
                      : "todo"
                }
              />
            ))}
          </ol>

          {activeQuestion ? (
            <div className="la-game-question">
              <h4>{tx(lang, activeQuestion.prompt)}</h4>
              <ul className="la-game-options">
                {(activeQuestion.options ?? []).map((option, optionIndex) => {
                  const isAnswer = activeQuestion.answer === optionIndex;
                  const picked = quiz.chosen === optionIndex;
                  const showState = quiz.chosen !== null;
                  return (
                    <li key={optionIndex}>
                      <button
                        type="button"
                        className="la-game-option"
                        disabled={showState}
                        data-correct={showState && isAnswer ? true : undefined}
                        data-wrong={showState && picked && !isAnswer ? true : undefined}
                        onClick={() => answerQuiz(optionIndex)}
                      >
                        <span className="la-game-option-mark" aria-hidden="true">
                          {showState && isAnswer ? (
                            <Check className="size-4" />
                          ) : showState && picked ? (
                            <X className="size-4" />
                          ) : (
                            String.fromCharCode(65 + optionIndex)
                          )}
                        </span>
                        <span>{tx(lang, option)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {quiz.chosen !== null && (
                <div className="la-game-feedback" data-correct={quiz.correct || undefined} role="status">
                  <strong>{quiz.correct ? L("Correct!", "सही!") : L("Not quite", "सही नहीं")}</strong>
                  <p>{tx(lang, activeQuestion.explanation)}</p>
                  <button type="button" className="la-btn la-btn-small la-btn-primary" onClick={nextQuiz}>
                    {quiz.index >= quiz.pool.length - 1 ? L("See score", "अंक देखें") : L("Next question", "अगला प्रश्न")}{" "}
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="la-game-result">
              <Lifey mood={quiz.score >= 4 ? "celebrating" : "encouraging"} size={120} />
              <div>
                <p className="la-big-number">
                  {quiz.score}
                  <span> / {quiz.pool.length}</span>
                </p>
                <p>
                  {label(lang, "blitzComplete")} · {quiz.score} {label(lang, "correctLabel")}
                </p>
                <p className="la-hint">{label(lang, "practiceOnlyNote")}</p>
                <button type="button" className="la-btn la-btn-primary" onClick={replay}>
                  <RefreshCw aria-hidden="true" className="size-4" /> {label(lang, "playAgain")}
                </button>
              </div>
            </div>
          )}
          <p className="la-hint la-game-note">{label(lang, "practiceOnlyNote")}</p>
        </div>
      )}

      {active === "organs" && organs && (
        <div className="la-game-panel" role="region" aria-label={label(lang, "gameOrgans")}>
          <header className="la-game-panel-head">
            <div>
              <p className="la-eyebrow">{label(lang, "gameOrgans")}</p>
              <h3>
                {organIndex >= organs.length
                  ? label(lang, "organRoundComplete")
                  : `${L("Organ", "अंग")} ${organIndex + 1} / ${organs.length}`}
              </h3>
            </div>
            <button type="button" className="la-icon-btn" onClick={close} aria-label={label(lang, "closeGame")}>
              <X aria-hidden="true" className="size-4" />
            </button>
          </header>

          {currentOrgan ? (
            <div className="la-game-question">
              <p className="la-hint">{label(lang, "whichSystem")}</p>
              <h4>{tx(lang, currentOrgan.name)}</h4>
              <ul className="la-game-options la-game-options-grid">
                {currentOrgan.options.map((systemId) => {
                  const system = ANATOMY_SYSTEM_INDEX.get(systemId);
                  const isAnswer = systemId === currentOrgan.system;
                  const picked = currentOrgan.chosen === systemId;
                  const showState = currentOrgan.chosen !== null;
                  return (
                    <li key={systemId}>
                      <button
                        type="button"
                        className="la-game-option"
                        disabled={showState}
                        data-correct={showState && isAnswer ? true : undefined}
                        data-wrong={showState && picked && !isAnswer ? true : undefined}
                        onClick={() => answerOrgan(systemId)}
                      >
                        <span className="la-game-option-mark" aria-hidden="true">
                          {showState && isAnswer ? (
                            <Check className="size-4" />
                          ) : showState && picked ? (
                            <X className="size-4" />
                          ) : null}
                        </span>
                        <span>{system ? tx(lang, system.title) : systemId}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {currentOrgan.chosen && (
                <div className="la-game-feedback" data-correct={(currentOrgan.chosen === currentOrgan.system) || undefined} role="status">
                  <strong>
                    {currentOrgan.chosen === currentOrgan.system ? L("Correct!", "सही!") : L("Not quite", "सही नहीं")}
                  </strong>
                  <p>
                    {tx(lang, currentOrgan.name)} ·{" "}
                    {tx(lang, ANATOMY_SYSTEM_INDEX.get(currentOrgan.system)?.title ?? { en: "", hi: "" })}
                    {ANATOMY_SYSTEM_INDEX.get(currentOrgan.system)
                      ? ` — ${tx(lang, ANATOMY_SYSTEM_INDEX.get(currentOrgan.system)!.description)}`
                      : ""}
                  </p>
                  <button type="button" className="la-btn la-btn-small la-btn-primary" onClick={nextOrgan}>
                    {organIndex >= organs.length - 1 ? L("See score", "अंक देखें") : L("Next organ", "अगला अंग")}{" "}
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="la-game-result">
              <Lifey mood={organScore >= 4 ? "celebrating" : "encouraging"} size={120} />
              <div>
                <p className="la-big-number">
                  {organScore}
                  <span> / {organs.length}</span>
                </p>
                <p>
                  {label(lang, "organRoundComplete")} · {organScore} {label(lang, "correctLabel")}
                </p>
                <p className="la-hint">{label(lang, "practiceOnlyNote")}</p>
                <button type="button" className="la-btn la-btn-primary" onClick={replay}>
                  <RefreshCw aria-hidden="true" className="size-4" /> {label(lang, "playAgain")}
                </button>
              </div>
            </div>
          )}
          <p className="la-hint la-game-note">{label(lang, "practiceOnlyNote")}</p>
        </div>
      )}
    </section>
  );
}
