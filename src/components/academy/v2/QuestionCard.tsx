import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Check, CircleHelp, X } from "lucide-react";
import type { QuizAnswer, QuizQuestion } from "@/data/academy";
import { gradeQuestion, isSelfChecked, type QuestionGrade } from "@/lib/academyAssessment";
import { label, tx, type Lang } from "./ui";

/**
 * One question of any format. Feedback is shown only after the learner commits
 * an answer, and a wrong choice is explained rather than only marked.
 */

interface Props {
  lang: Lang;
  question: QuizQuestion;
  onAnswered: (answer: QuizAnswer, correct: boolean | null) => void;
  onNext: () => void;
  nextLabel: string;
  index: number;
  total: number;
}

function shuffle<T>(items: T[], seed: string): T[] {
  // Deterministic per question, so a reload shows the same order.
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) % 100_000;
  const copy = [...items];
  for (let cursor = copy.length - 1; cursor > 0; cursor -= 1) {
    hash = (hash * 1103515245 + 12345) % 2_147_483_648;
    const swap = hash % (cursor + 1);
    [copy[cursor], copy[swap]] = [copy[swap], copy[cursor]];
  }
  return copy;
}

export function QuestionCard({ lang, question, onAnswered, onNext, nextLabel, index, total }: Props) {
  const [answer, setAnswer] = useState<QuizAnswer | undefined>(undefined);
  const [checked, setChecked] = useState(false);
  const [grade, setGrade] = useState<QuestionGrade | null>(null);
  const selfChecked = isSelfChecked(question);

  const rightOrder = useMemo(
    () => shuffle(
      Array.from({ length: question.pairs?.length ?? 0 }, (_, i) => i),
      `${question.id}:right`,
    ),
    [question.id, question.pairs?.length],
  );
  const [order, setOrder] = useState<number[]>(() => (question.items ?? []).map((_, i) => i));
  const [matchChoice, setMatchChoice] = useState<Record<number, number>>({});

  const commit = (value: QuizAnswer) => {
    const result = gradeQuestion(question, value);
    setAnswer(value);
    setChecked(true);
    setGrade(result);
    onAnswered(value, result.correct);
  };

  const choose = (optionIndex: number) => {
    if (checked) return;
    if (question.kind === "multiple-answer") {
      const current = Array.isArray(answer) ? answer : [];
      setAnswer(
        current.includes(optionIndex)
          ? current.filter((value) => value !== optionIndex)
          : [...current, optionIndex],
      );
      return;
    }
    commit(optionIndex);
  };

  const move = (from: number, delta: number) => {
    if (checked) return;
    const to = from + delta;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[from], next[to]] = [next[to], next[from]];
    setOrder(next);
  };

  const optionKinds = [
    "multiple-choice",
    "multiple-answer",
    "true-false",
    "scenario",
    "image",
    "rapid-check",
  ];
  const isOption = optionKinds.includes(question.kind);
  const chosen = Array.isArray(answer) ? answer : typeof answer === "number" ? [answer] : [];

  const correctText = () => {
    if (!grade) return "";
    if (typeof question.answer === "number" && question.options?.[question.answer]) {
      return tx(lang, question.options[question.answer]);
    }
    if (question.kind === "multiple-answer") {
      return (question.answers ?? [])
        .map((optionIndex) => question.options?.[optionIndex])
        .filter((option): option is NonNullable<typeof option> => Boolean(option))
        .map((option) => tx(lang, option))
        .join(" · ");
    }
    if (question.kind === "match") {
      return (question.pairs ?? []).map((pair) => `${tx(lang, pair.left)} → ${tx(lang, pair.right)}`).join(" · ");
    }
    if (question.kind === "sequence") {
      return (question.items ?? []).map((item) => tx(lang, item)).join(" → ");
    }
    if (question.kind === "fill-in-term") return (grade.accepted ?? question.accepted ?? []).join(" / ");
    return "";
  };

  return (
    <article className="ac2-question" data-kind={question.kind} data-state={checked ? (grade?.correct ? "right" : grade?.correct === false ? "wrong" : "self") : "open"}>
      <header className="ac2-question-head">
        <span className="ac2-question-count">
          {index + 1} / {total}
        </span>
        <span className="ac2-chip" data-tone="neutral">
          {question.kind.replace(/-/g, " ")}
        </span>
      </header>
      <h3 className="ac2-question-prompt">{tx(lang, question.prompt)}</h3>

      {question.kind === "image" && <ImageFigure imageId={question.imageId} lang={lang} />}

      {isOption && (
        <ul className="ac2-options">
          {(question.options ?? []).map((option, optionIndex) => {
            const selected = chosen.includes(optionIndex);
            const isCorrectOption =
              question.kind === "multiple-answer"
                ? Boolean(question.answers?.includes(optionIndex))
                : question.answer === optionIndex;
            const correct = checked && isCorrectOption;
            const wrong = checked && selected && !isCorrectOption;
            return (
              <li key={optionIndex}>
                <button
                  type="button"
                  className="ac2-option"
                  aria-pressed={selected}
                  data-correct={correct || undefined}
                  data-wrong={wrong || undefined}
                  onClick={() => choose(optionIndex)}
                  disabled={checked}
                >
                  <span className="ac2-option-mark" aria-hidden="true">
                    {correct ? <Check className="size-4" /> : wrong ? <X className="size-4" /> : String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span>{tx(lang, option)}</span>
                </button>
                {checked && wrong && question.whyWrong?.[optionIndex] && (
                  <p className="ac2-why-wrong">{tx(lang, question.whyWrong[optionIndex])}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {question.kind === "multiple-answer" && !checked && (
        <p className="ac2-hint">{label(lang, "selectAll")}</p>
      )}
      {question.kind === "multiple-answer" && !checked && (
        <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => commit(Array.isArray(answer) ? answer : [])}>
          {label(lang, "checkAnswer")}
        </button>
      )}

      {question.kind === "match" && (
        <ul className="ac2-match">
          {(question.pairs ?? []).map((pair, leftIndex) => {
            const chosenRight = matchChoice[leftIndex];
            const pairRight = checked ? grade?.pairResults?.[leftIndex] : undefined;
            return (
              <li key={leftIndex} data-correct={pairRight === true || undefined} data-wrong={pairRight === false || undefined}>
                <span className="ac2-match-left">{tx(lang, pair.left)}</span>
                <select
                  aria-label={`${tx(lang, pair.left)} — ${label(lang, "matchPairs")}`}
                  value={chosenRight ?? ""}
                  disabled={checked}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setMatchChoice((current) => ({ ...current, [leftIndex]: value }));
                  }}
                >
                  <option value="">—</option>
                  {rightOrder.map((rightIndex) => (
                    <option key={rightIndex} value={rightIndex}>
                      {tx(lang, (question.pairs ?? [])[rightIndex].right)}
                    </option>
                  ))}
                </select>
              </li>
            );
          })}
        </ul>
      )}
      {question.kind === "match" && !checked && (
        <button
          type="button"
          className="ac2-btn ac2-btn-primary"
          disabled={Object.keys(matchChoice).length < (question.pairs?.length ?? 0)}
          onClick={() => commit((question.pairs ?? []).map((_, leftIndex) => matchChoice[leftIndex] ?? -1))}
        >
          {label(lang, "checkAnswer")}
        </button>
      )}

      {question.kind === "sequence" && (
        <ol className="ac2-sequence">
          {order.map((itemIndex, position) => (
            <li key={itemIndex} data-correct={checked && itemIndex === position ? true : undefined} data-wrong={checked && itemIndex !== position ? true : undefined}>
              <span className="ac2-sequence-num">{position + 1}</span>
              <span className="ac2-sequence-text">{tx(lang, (question.items ?? [])[itemIndex])}</span>
              {!checked && (
                <span className="ac2-sequence-buttons">
                  <button type="button" onClick={() => move(position, -1)} aria-label={label(lang, "moveUp")} disabled={position === 0}>
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" onClick={() => move(position, 1)} aria-label={label(lang, "moveDown")} disabled={position === order.length - 1}>
                    <ArrowDown className="size-4" />
                  </button>
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
      {question.kind === "sequence" && !checked && (
        <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => commit(order)}>
          {label(lang, "checkAnswer")}
        </button>
      )}

      {question.kind === "fill-in-term" && (
        <div className="ac2-fill">
          <label htmlFor={`fill-${question.id}`}>{label(lang, "typeAnswer")}</label>
          <input
            id={`fill-${question.id}`}
            type="text"
            autoComplete="off"
            value={typeof answer === "string" ? answer : ""}
            disabled={checked}
            onChange={(event) => setAnswer(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !checked) commit(event.currentTarget.value);
            }}
          />
          {!checked && (
            <button
              type="button"
              className="ac2-btn ac2-btn-primary"
              disabled={!answer || String(answer).trim().length === 0}
              onClick={() => commit(String(answer ?? ""))}
            >
              {label(lang, "checkAnswer")}
            </button>
          )}
        </div>
      )}

      {selfChecked && (
        <div className="ac2-fill">
          <label htmlFor={`self-${question.id}`}>{label(lang, "typeAnswer")}</label>
          <textarea
            id={`self-${question.id}`}
            rows={3}
            value={typeof answer === "string" ? answer : ""}
            disabled={checked}
            onChange={(event) => setAnswer(event.target.value)}
          />
          {!checked ? (
            <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => commit(String(answer ?? ""))}>
              {label(lang, "showModelAnswer")}
            </button>
          ) : (
            <div className="ac2-model-answer">
              <strong>{label(lang, "modelAnswer")}</strong>
              <p>{question.modelAnswer ? tx(lang, question.modelAnswer) : ""}</p>
              <span className="ac2-chip" data-tone="neutral">
                {label(lang, "selfChecked")}
              </span>
            </div>
          )}
        </div>
      )}

      {checked && (
        <div className="ac2-feedback" role="status" data-tone={grade?.correct === true ? "right" : grade?.correct === false ? "wrong" : "neutral"}>
          <strong>
            {grade?.correct === true ? (
              <>
                <Check className="size-4" aria-hidden="true" /> {label(lang, "correct")}
              </>
            ) : grade?.correct === false ? (
              <>
                <CircleHelp className="size-4" aria-hidden="true" /> {label(lang, "notQuite")}
              </>
            ) : (
              <>
                <CircleHelp className="size-4" aria-hidden="true" /> {label(lang, "selfChecked")}
              </>
            )}
          </strong>
          {grade?.correct === false && correctText() && (
            <p className="ac2-correct-answer">
              <span>{lang === "hi" ? "सही उत्तर:" : "Correct answer:"}</span> {correctText()}
            </p>
          )}
          <p>{tx(lang, question.explanation)}</p>
          <button type="button" className="ac2-btn ac2-btn-primary" onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      )}
    </article>
  );
}

function ImageFigure({ imageId, lang }: { imageId?: string; lang: Lang }) {
  if (imageId !== "cell") {
    return (
      <figure className="ac2-figure">
        <figcaption>{lang === "hi" ? "चित्र" : "Illustration"}</figcaption>
      </figure>
    );
  }
  return (
    <figure className="ac2-figure">
      <svg viewBox="0 0 220 140" role="img" aria-label={lang === "hi" ? "एक कोशिका का सरल चित्र" : "A simple drawing of one cell"}>
        <ellipse cx="110" cy="70" rx="94" ry="58" className="ac2-cell-membrane" />
        <ellipse cx="110" cy="70" rx="82" ry="48" className="ac2-cell-cytoplasm" />
        <circle cx="98" cy="62" r="22" className="ac2-cell-nucleus" />
        <circle cx="98" cy="62" r="9" className="ac2-cell-nucleolus" />
        <ellipse cx="150" cy="52" rx="14" ry="8" className="ac2-cell-organelle" transform="rotate(-18 150 52)" />
        <ellipse cx="152" cy="90" rx="12" ry="7" className="ac2-cell-organelle" transform="rotate(14 152 90)" />
        <circle cx="60" cy="88" r="6" className="ac2-cell-organelle" />
        <circle cx="70" cy="48" r="5" className="ac2-cell-organelle" />
      </svg>
      <figcaption>{lang === "hi" ? "एक कोशिका: झिल्ली, नाभिक और छोटे अंग" : "One cell: membrane, nucleus and small organelles"}</figcaption>
    </figure>
  );
}
