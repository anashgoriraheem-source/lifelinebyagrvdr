import { useMemo, useState } from "react";
import { Check, ChevronRight, CircleHelp, RotateCcw, X } from "lucide-react";
import type { Lesson, QuizQuestion } from "@/data/academy";
import { autoGradedQuestions, scoreQuiz, type AcademyRecord } from "@/lib/academy";
import { pick, uiText, type Lang } from "./shared";

export interface QuizResult {
  answers: Record<string, number | null>;
  correct: number;
  total: number;
  lastQuestionIndex: number;
}

interface Props {
  lang: Lang;
  lesson: Lesson;
  record?: AcademyRecord;
  onComplete: (result: QuizResult) => void;
}

export function AcademyQuiz({ lang, lesson, record, onComplete }: Props) {
  const questions = lesson.quiz;
  const autoCount = autoGradedQuestions(lesson).length;
  const resumeAt =
    record && !record.completedAt && record.lastQuestionIndex > 0
      ? Math.min(record.lastQuestionIndex, questions.length - 1)
      : 0;

  const [index, setIndex] = useState(resumeAt);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const [showModel, setShowModel] = useState(false);

  const question = questions[index];
  const selected = answers[question.id] ?? null;
  const isChecked = Boolean(checked[question.id]);
  const isShort = question.kind === "short-answer";

  const answeredCount = useMemo(() => Object.keys(checked).length, [checked]);

  function choose(optionIndex: number) {
    if (isChecked) return;
    setAnswers((current) => ({ ...current, [question.id]: optionIndex }));
  }

  function check() {
    if (isShort) {
      setShowModel(true);
      return;
    }
    if (selected === null) return;
    setChecked((current) => ({ ...current, [question.id]: true }));
  }

  function advance() {
    if (index < questions.length - 1) {
      setIndex(index + 1);
      setShowModel(false);
      return;
    }
    const scored = scoreQuiz(lesson, answers);
    setResult(scored);
    setFinished(true);
    onComplete({
      answers,
      correct: scored.correct,
      total: scored.total,
      lastQuestionIndex: index,
    });
  }

  function retry() {
    setAnswers({});
    setChecked({});
    setShowModel(false);
    setIndex(0);
    setFinished(false);
    setResult(null);
  }

  if (finished && result) {
    const percent = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;
    return (
      <div className="ac-quiz ac-quiz--done">
        <h3 className="ac-quiz-title">{uiText(lang, "quizComplete")}</h3>
        <p className="ac-score">
          <strong>
            {result.correct} / {result.total}
          </strong>{" "}
          <span>({percent}%)</span>
        </p>
        <p className="ac-muted">{uiText(lang, "questionsGraded")}</p>
        <p>{percent >= 75 ? uiText(lang, "quizPassNote") : uiText(lang, "quizFailNote")}</p>
        <div className="ac-quiz-actions">
          <button type="button" className="ac-button ac-button--quiet" onClick={retry}>
            <RotateCcw aria-hidden="true" className="size-4" /> {uiText(lang, "retryQuiz")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ac-quiz">
      <div className="ac-quiz-head">
        <h3 className="ac-quiz-title">{uiText(lang, "assessment")}</h3>
        <span className="ac-quiz-count">
          {uiText(lang, "question")} {index + 1} {uiText(lang, "of")} {questions.length}
        </span>
      </div>
      <div
        className="ac-bar ac-bar--quiz"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={answeredCount}
        aria-label={`${uiText(lang, "question")} ${index + 1} ${uiText(lang, "of")} ${questions.length}`}
      >
        <span style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>

      {resumeAt > 0 && index === resumeAt && Object.keys(answers).length === 0 && (
        <p className="ac-resume" role="note">
          {uiText(lang, "resumeNote")}
        </p>
      )}

      <p className="ac-quiz-prompt">{pick(lang, question.prompt)}</p>
      <span className="ac-tag">{kindLabel(lang, question.kind)}</span>

      {isShort ? (
        <ShortAnswer
          lang={lang}
          question={question}
          showModel={showModel}
          onReveal={() => setShowModel(true)}
          onDone={advance}
        />
      ) : (
        <>
          <ul className="ac-options">
            {(question.options ?? []).map((option, optionIndex) => {
              const state = !isChecked
                ? selected === optionIndex
                  ? "selected"
                  : undefined
                : optionIndex === question.answer
                  ? "correct"
                  : selected === optionIndex
                    ? "wrong"
                    : undefined;
              return (
                <li key={optionIndex}>
                  <button
                    type="button"
                    className="ac-option"
                    data-state={state}
                    aria-pressed={selected === optionIndex}
                    onClick={() => choose(optionIndex)}
                    disabled={isChecked}
                  >
                    <span className="ac-option-mark" aria-hidden="true">
                      {state === "correct" ? <Check /> : state === "wrong" ? <X /> : null}
                    </span>
                    <span>{pick(lang, option)}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {isChecked && (
            <div className="ac-feedback" role="status" data-correct={selected === question.answer ? "true" : "false"}>
              <strong>
                {selected === question.answer ? uiText(lang, "correct") : uiText(lang, "notQuite")}
              </strong>
              <p>
                <span className="ac-feedback-label">{uiText(lang, "explanation")}: </span>
                {pick(lang, question.explanation)}
              </p>
            </div>
          )}

          <div className="ac-quiz-actions">
            {!isChecked ? (
              <button
                type="button"
                className="ac-button"
                onClick={check}
                disabled={selected === null}
              >
                {uiText(lang, "checkAnswer")}
                <CircleHelp aria-hidden="true" className="size-4" />
              </button>
            ) : (
              <button type="button" className="ac-button" onClick={advance}>
                {index === questions.length - 1 ? uiText(lang, "finishQuiz") : uiText(lang, "nextQuestion")}
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            )}
          </div>
        </>
      )}
      <p className="ac-quiz-note">
        {autoCount} {uiText(lang, "questionsGraded")}
      </p>
    </div>
  );
}

function ShortAnswer({
  lang,
  question,
  showModel,
  onReveal,
  onDone,
}: {
  lang: Lang;
  question: QuizQuestion;
  showModel: boolean;
  onReveal: () => void;
  onDone: () => void;
}) {
  return (
    <div className="ac-short">
      <p className="ac-muted">{uiText(lang, "shortAnswerNote")}</p>
      <textarea
        className="ac-textarea"
        aria-label={uiText(lang, "modelAnswer")}
        rows={4}
        placeholder={uiText(lang, "searchPlaceholder")}
      />
      {showModel ? (
        <div className="ac-model" role="status">
          <h4>{uiText(lang, "modelAnswer")}</h4>
          <p>{pick(lang, question.modelAnswer ?? question.explanation)}</p>
          <p className="ac-muted">
            <span className="ac-feedback-label">{uiText(lang, "explanation")}: </span>
            {pick(lang, question.explanation)}
          </p>
          <div className="ac-quiz-actions">
            <button type="button" className="ac-button" onClick={onDone}>
              {uiText(lang, "markRead")} <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="ac-quiz-actions">
          <button type="button" className="ac-button ac-button--quiet" onClick={onReveal}>
            {uiText(lang, "modelAnswer")}
          </button>
        </div>
      )}
    </div>
  );
}

function kindLabel(lang: Lang, kind: QuizQuestion["kind"]) {
  const labels: Record<QuizQuestion["kind"], { en: string; hi: string }> = {
    "multiple-choice": { en: "Multiple choice", hi: "बहुविकल्पीय" },
    "true-false": { en: "True or false", hi: "सही या गलत" },
    scenario: { en: "Scenario", hi: "परिदृश्य" },
    "short-answer": { en: "Short answer", hi: "लघु उत्तर" },
    "multiple-answer": { en: "Choose all that apply", hi: "सभी सही चुनें" },
    match: { en: "Match the pairs", hi: "जोड़ी मिलाएँ" },
    image: { en: "Identify the image", hi: "चित्र पहचानें" },
    sequence: { en: "Put in order", hi: "क्रम में रखें" },
    "fill-in-term": { en: "Name the term", hi: "शब्द लिखें" },
    "rapid-check": { en: "Rapid check", hi: "झटपट जाँच" },
  };
  return pick(lang, labels[kind]);
}
