import { useRef, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import type { Lesson, QuizAnswer } from "@/data/academy";
import { academy2Lesson } from "@/data/academy/v2";
import type { ReviewOutcome, RevisionItem } from "@/lib/academy2";
import { QuestionCard } from "./QuestionCard";
import { LifeySay } from "./Lifey";
import { MedicalArt } from "./MedicalArt";
import { ProgressRing } from "./ProgressRing";
import { Bar, Chip, Empty, Section, label, tx, type Lang } from "./ui";

interface Props {
  lang: Lang;
  items: RevisionItem[];
  onReview: (lesson: Lesson, questionId: string, answer: QuizAnswer | undefined) => ReviewOutcome;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

interface Row {
  item: RevisionItem;
  lesson: Lesson;
}

export function RevisionView({ lang, items, onReview, onBack, onOpenLesson }: Props) {
  // Snapshot the due list: answering a question reschedules it and the live
  // list would shrink underneath the runner.
  const [queue] = useState<Row[]>(() =>
    items
      .map((item) => ({ item, lesson: academy2Lesson(item.lessonId) }))
      .filter((row): row is Row => Boolean(row.lesson)),
  );
  const [index, setIndex] = useState(0);
  const results = useRef<boolean[]>([]);
  const [xp, setXp] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = queue[index];
  const question = current?.lesson.quiz.find((row) => row.id === current.item.questionId);

  if (queue.length === 0) {
    return (
      <div className="ac2-path">
        <header className="ac2-page-head la-page-head-rich">
          <div>
            <h1>{label(lang, "revision")}</h1>
          </div>
          <div className="la-page-head-art" aria-hidden="true">
            <MedicalArt topic="cells" />
          </div>
        </header>
        <div className="la-page-guide">
          <LifeySay lang={lang} mood="encouraging" size={112} text={label(lang, "lifeyEncourage")} />
        </div>
        <Empty>{label(lang, "noRevisionYet")}</Empty>
        <Empty>{label(lang, "nothingDue")}</Empty>
        <button type="button" className="ac2-btn" onClick={onBack}>
          <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "backToDashboard")}
        </button>
      </div>
    );
  }

  if (finished) {
    const correct = results.current.filter(Boolean).length;
    return (
      <div className="ac2-path">
        <header className="ac2-page-head la-page-head-rich">
          <div>
            <h1>{label(lang, "revision")}</h1>
          </div>
          <div className="la-page-head-art" aria-hidden="true">
            <MedicalArt topic="cells" />
          </div>
        </header>
        <div className="la-page-guide">
          <LifeySay
            lang={lang}
            mood={correct === queue.length ? "celebrating" : "encouraging"}
            size={112}
            text={label(lang, correct === queue.length ? "lifeyCelebrate" : "lifeyEncourage")}
          />
        </div>
        <Section title={label(lang, "yourResult")}>
          <div className="la-result-score">
            <ProgressRing
              value={queue.length > 0 ? Math.round((correct / queue.length) * 100) : 0}
              size={128}
              tone={correct === queue.length ? "green" : "gold"}
              label={label(lang, "revision")}
            />
            <div>
              <p className="ac2-big-number">
                {correct}
                <span>
                  {" "}
                  / {queue.length} {label(lang, "questions")}
                </span>
              </p>
              <Bar value={correct} max={queue.length} label={label(lang, "revision")} />
            </div>
          </div>
          <div className="ac2-result-chips">
            {xp > 0 && (
              <Chip tone="gold">
                +{xp} {label(lang, "xpEarned")}
              </Chip>
            )}
            <Chip tone="neutral">{label(lang, "reviewAgain")}</Chip>
          </div>
          <div className="ac2-lesson-foot">
            <button type="button" className="ac2-btn" onClick={onBack}>
              <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "backToDashboard")}
            </button>
            <button
              type="button"
              className="ac2-btn ac2-btn-primary"
              onClick={() => {
                results.current = [];
                setIndex(0);
                setXp(0);
                setFinished(false);
              }}
            >
              <RotateCcw aria-hidden="true" className="size-4" /> {label(lang, "tryAgain")}
            </button>
          </div>
          <p className="ac2-hint">
            {lang === "hi"
              ? "सही उत्तर आगे बाद में, गलत उत्तर दस मिनट में फिर आएगा।"
              : "A correct answer returns later; a wrong one comes back in ten minutes."}
          </p>
        </Section>
      </div>
    );
  }

  if (!current || !question) {
    return <Empty>{label(lang, "noRevisionYet")}</Empty>;
  }

  return (
    <div className="ac2-revision">
      <header className="ac2-page-head la-page-head-rich">
        <div>
          <h1>{label(lang, "revision")}</h1>
          <p className="ac2-hint">
            {queue.length} {label(lang, "revisionCount")} · {label(lang, "dueNow")}
          </p>
        </div>
        <div className="la-page-head-art" aria-hidden="true">
          <MedicalArt topic="cells" />
        </div>
      </header>

      <div className="la-page-guide">
        <LifeySay lang={lang} mood="teaching" size={104} text={label(lang, "lifeyLessonHint")} />
      </div>

      <div className="ac2-revision-source">
        <button type="button" className="ac2-link" onClick={() => onOpenLesson(current.lesson.id)}>
          {tx(lang, current.lesson.title)}
        </button>
        <Chip tone={current.item.lapses > 1 ? "amber" : "neutral"}>
          {lang === "hi" ? "दोहराव" : "Revision"} {index + 1}/{queue.length}
        </Chip>
      </div>

      <QuestionCard
        key={`${current.item.questionId}:${index}`}
        lang={lang}
        question={question}
        index={index}
        total={queue.length}
        nextLabel={index + 1 >= queue.length ? label(lang, "seeResults") : label(lang, "nextQuestion")}
        onAnswered={(answer) => {
          const outcome = onReview(current.lesson, current.item.questionId, answer);
          results.current = [...results.current, outcome.correct];
          setXp((value) => value + outcome.xpAwarded);
        }}
        onNext={() => {
          if (index + 1 >= queue.length) {
            setFinished(true);
            return;
          }
          setIndex(index + 1);
        }}
      />
    </div>
  );
}
