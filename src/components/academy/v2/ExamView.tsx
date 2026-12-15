import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award, GraduationCap } from "lucide-react";
import type { QuizAnswer, QuizQuestion } from "@/data/academy";
import { ACADEMY_LESSONS } from "@/data/academy";
import { autoGradedQuestions } from "@/lib/academyAssessment";
import type { Academy2Dashboard, Academy2Profile } from "@/lib/academy2";
import { FINAL_EXAM_PASS_PERCENT } from "@/lib/academy2";
import { QuestionCard } from "./QuestionCard";
import { LifeySay } from "./Lifey";
import { MedicalArt } from "./MedicalArt";
import { ProgressRing } from "./ProgressRing";
import { Bar, Chip, Section, label, tx, type Lang } from "./ui";

interface Props {
  lang: Lang;
  profile: Academy2Profile;
  dashboard: Academy2Dashboard;
  onFinish: (score: number, total: number) => { passed: boolean; percent: number };
  onCertificate: () => void;
  onBack: () => void;
}

interface ExamRow {
  lessonId: string;
  question: QuizQuestion;
}

const EXAM_QUESTIONS = 20;

/**
 * The final examination is drawn from the published lessons' automatically
 * graded questions. It has no timer and no speed score. Passing is 80% and the
 * certificate says, in both languages, that it is education and not a
 * qualification.
 */
export function ExamView({ lang, profile, dashboard, onFinish, onCertificate, onBack }: Props) {
  const pool = useMemo<ExamRow[]>(() => {
    const rows = ACADEMY_LESSONS.flatMap((lesson) =>
      autoGradedQuestions(lesson).map((question) => ({ lessonId: lesson.id, question })),
    );
    if (rows.length <= EXAM_QUESTIONS) return rows;
    const step = Math.floor(rows.length / EXAM_QUESTIONS);
    return Array.from({ length: EXAM_QUESTIONS }, (_, index) => rows[Math.min(rows.length - 1, index * step)]);
  }, []);

  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const correctRef = useRef(0);
  const [result, setResult] = useState<{ passed: boolean; percent: number; score: number } | null>(null);

  const requirement = dashboard.finalExam;
  const current = pool[index];
  const last = index >= pool.length - 1;

  if (result) {
    return (
      <div className="ac2-exam">
        <header className="ac2-page-head la-page-head-rich">
          <div>
            <h1>{label(lang, "finalExam")}</h1>
          </div>
          <div className="la-page-head-art" aria-hidden="true">
            <MedicalArt topic="brain" />
          </div>
        </header>
        <div className="la-page-guide">
          <LifeySay
            lang={lang}
            mood={result.passed ? "celebrating" : "encouraging"}
            size={112}
            text={label(lang, result.passed ? "lifeyCelebrate" : "lifeyEncourage")}
          />
        </div>
        <Section title={label(lang, "yourResult")}>
          <div className="la-result-score">
            <ProgressRing
              value={result.percent}
              size={128}
              tone={result.passed ? "green" : "gold"}
              label={label(lang, "finalExam")}
            />
            <div>
              <p className="ac2-big-number">
                {result.percent}%
                <span>
                  {" "}
                  · {result.score}/{pool.length} {label(lang, "questions")}
                </span>
              </p>
              <Bar value={result.percent} max={100} label={label(lang, "examPassMark")} />
            </div>
          </div>
          <div className="ac2-result-chips">
            <Chip tone={result.passed ? "green" : "amber"}>
              {result.passed ? label(lang, "examPassed") : label(lang, "examFailed")}
            </Chip>
            <Chip tone="neutral">
              {label(lang, "examPassMark")}: {FINAL_EXAM_PASS_PERCENT}%
            </Chip>
          </div>
          <p className="ac2-hint">{label(lang, "educationalOnly")}</p>
          <div className="ac2-lesson-foot">
            <button type="button" className="ac2-btn" onClick={onBack}>
              <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "backToDashboard")}
            </button>
            <button
              type="button"
              className="ac2-btn"
              onClick={() => {
                correctRef.current = 0;
                setIndex(0);
                setResult(null);
                setStarted(false);
              }}
            >
              {label(lang, "retake")}
            </button>
            {result.passed && (
              <button type="button" className="ac2-btn ac2-btn-primary" onClick={onCertificate}>
                <Award aria-hidden="true" className="size-4" /> {label(lang, "certificate")}
              </button>
            )}
            {!result.passed && profile.finalExam && (
              // A failed retake never revokes an earlier pass, so the
              // certificate stays reachable from the result screen too.
              <button type="button" className="ac2-btn" onClick={onCertificate}>
                <Award aria-hidden="true" className="size-4" /> {label(lang, "certificate")}
              </button>
            )}
          </div>
        </Section>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="ac2-exam">
        <header className="ac2-page-head la-page-head-rich">
          <div>
            <h1>{label(lang, "finalExam")}</h1>
          </div>
          <div className="la-page-head-art" aria-hidden="true">
            <MedicalArt topic="brain" />
          </div>
        </header>
        <div className="la-page-guide">
          <LifeySay lang={lang} mood="teaching" size={112} text={label(lang, "lifeyExamHint")} />
        </div>
        <Section title={label(lang, "examStart")}>
          <p>{label(lang, "examIntro")}</p>
          <ul className="ac2-bullets">
            <li>
              {label(lang, "examQuestions")}: {pool.length}
            </li>
            <li>{label(lang, "examPassMark")}: {FINAL_EXAM_PASS_PERCENT}%</li>
            <li>{label(lang, "examNoTimer")}</li>
          </ul>
          <Bar value={requirement.completed} max={Math.max(1, requirement.required)} label={label(lang, "examRequirement")} />
          <p className="ac2-hint">
            {requirement.completed} / {requirement.required}{" "}
            {tx(lang, {
              en: "required lessons completed",
              hi: "आवश्यक पाठ पूरे हुए",
            })}{" "}
            · {ACADEMY_LESSONS.length} {tx(lang, { en: "published in total", hi: "कुल प्रकाशित" })}
          </p>
          <div className="ac2-lesson-foot">
            <button type="button" className="ac2-btn" onClick={onBack}>
              <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "backToDashboard")}
            </button>
            {requirement.unlocked ? (
              <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => setStarted(true)}>
                <GraduationCap aria-hidden="true" className="size-4" /> {label(lang, "examStart")}
              </button>
            ) : (
              <button type="button" className="ac2-btn" disabled>
                {label(lang, "examLocked")}
              </button>
            )}
          </div>
          {profile.finalExam && (
            <p className="ac2-hint">
              {label(lang, "examPassed")} · {profile.finalExam.percent}% ·{" "}
              <button type="button" className="ac2-link" onClick={onCertificate}>
                {label(lang, "certificate")}
              </button>
            </p>
          )}
        </Section>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="ac2-exam">
      <header className="ac2-page-head la-page-head-rich">
        <div>
          <h1>{label(lang, "finalExam")}</h1>
          <p className="ac2-hint">{label(lang, "examNoTimer")}</p>
        </div>
        <div className="la-page-head-art" aria-hidden="true">
          <MedicalArt topic="brain" />
        </div>
      </header>
      <QuestionCard
        key={`${current.lessonId}:${current.question.id}:${index}`}
        lang={lang}
        question={current.question}
        index={index}
        total={pool.length}
        nextLabel={last ? label(lang, "seeResults") : label(lang, "nextQuestion")}
        onAnswered={(answer: QuizAnswer, correct: boolean | null) => {
          if (correct === true) correctRef.current += 1;
        }}
        onNext={() => {
          if (last) {
            const outcome = onFinish(correctRef.current, pool.length);
            setResult({ passed: outcome.passed, percent: outcome.percent, score: correctRef.current });
            return;
          }
          setIndex(index + 1);
        }}
      />
      <p className="ac2-hint">{tx(lang, { en: "The result is stored on your account and this device.", hi: "परिणाम आपके खाते और इस डिवाइस पर सहेजा जाता है।" })}</p>
    </div>
  );
}
