import { useRef, useState } from "react";
import type { Lesson, QuizAnswer } from "@/data/academy";
import { label, tx, type Lang } from "./ui";
import { QuestionCard } from "./QuestionCard";
import { useLifeyCue } from "./lifey/LifeyStage";

/**
 * The full lesson assessment: every question once, in order, with feedback
 * after each answer. Short answers are self-checked and never scored.
 */

interface Props {
  lang: Lang;
  lesson: Lesson;
  onFinish: (answers: Record<string, QuizAnswer | undefined>) => void;
  startAt?: number;
}

export function AssessmentRunner({ lang, lesson, onFinish, startAt = 0 }: Props) {
  const [index, setIndex] = useState(Math.min(startAt, lesson.quiz.length - 1));
  const answersRef = useRef<Record<string, QuizAnswer | undefined>>({});
  const question = lesson.quiz[index];
  const last = index >= lesson.quiz.length - 1;
  const emitLifey = useLifeyCue();

  return (
    <div className="ac2-runner">
      <ol className="ac2-dots" aria-label={tx(lang, { en: "Question progress", hi: "प्रश्न प्रगति" })}>
        {lesson.quiz.map((row, dotIndex) => (
          <li
            key={row.id}
            data-state={dotIndex < index ? "done" : dotIndex === index ? "current" : "todo"}
            aria-current={dotIndex === index ? "step" : undefined}
          >
            <span className="sr-only">{dotIndex + 1}</span>
          </li>
        ))}
      </ol>
      <QuestionCard
        key={question.id}
        lang={lang}
        question={question}
        index={index}
        total={lesson.quiz.length}
        nextLabel={last ? label(lang, "seeResults") : label(lang, "nextQuestion")}
        onAnswered={(answer, correct) => {
          answersRef.current = { ...answersRef.current, [question.id]: answer };
          if (correct === true) emitLifey("correct");
          else if (correct === false) emitLifey("incorrect");
        }}
        onNext={() => {
          if (last) {
            onFinish(answersRef.current);
            return;
          }
          setIndex((current) => current + 1);
        }}
      />
    </div>
  );
}
