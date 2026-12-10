import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CheckCircle2, Clock, Layers, ShieldAlert } from "lucide-react";
import {
  ACADEMY_LEVELS,
  ACADEMY_MODULE_COVERAGE,
  ACADEMY_SOURCE_NOTE_TEXT,
  type ModuleCoverage,
} from "@/data/academy";
import {
  academyLevelProgress,
  isLessonCompleted,
  type AcademyProgressMap,
} from "@/lib/academy";
import { pick, uiText, countLabel, type Lang } from "./shared";

interface Props {
  lang: Lang;
  progress: AcademyProgressMap;
  activeLevel?: number;
}

export function AcademyCurriculum({ lang, progress, activeLevel }: Props) {
  return (
    <>
      <header className="ac-page-head">
        <span className="ll-eyebrow">
          <Layers aria-hidden="true" className="size-3.5" />
          {uiText(lang, "curriculum")}
        </span>
        <h1 className="ac-page-title">{uiText(lang, "curriculum")}</h1>
        <p className="ac-page-copy">{uiText(lang, "inventoryCopy")}</p>
        <nav className="ac-level-nav" aria-label={uiText(lang, "levels")}>
          {ACADEMY_LEVELS.map((level) => (
            <Link
              key={level.id}
              to="/academy"
              search={{ view: "curriculum", level: level.id }}
              className="ac-level-pill"
              data-active={activeLevel === level.id ? "true" : undefined}
              aria-current={activeLevel === level.id ? "true" : undefined}
            >
              {level.id}. {pick(lang, level.title)}
            </Link>
          ))}
        </nav>
      </header>

      {ACADEMY_LEVELS.map((level) => {
        const modules = ACADEMY_MODULE_COVERAGE.filter((row) => row.level.id === level.id);
        const levelProgress = academyLevelProgress(level.id, progress);
        return (
          <section
            key={level.id}
            id={`academy-level-${level.id}`}
            className="ac-level-section"
            aria-labelledby={`academy-level-${level.id}-title`}
          >
            <div className="ac-level-head">
              <span className="ac-level-badge">{level.id}</span>
              <div>
                <h2 id={`academy-level-${level.id}-title`} className="ac-level-heading">
                  {pick(lang, level.title)}
                </h2>
                <p className="ac-level-description">{pick(lang, level.description)}</p>
                <p className="ac-muted">{pick(lang, level.audience)}</p>
              </div>
              <div className="ac-level-head-progress">
                <strong>
                  {levelProgress.completed}/{levelProgress.publishedLessons}
                </strong>
                <span>{uiText(lang, "completed")}</span>
              </div>
            </div>

            <ol className="ac-modules">
              {modules.map((row) => (
                <ModuleCard key={row.module.id} row={row} lang={lang} progress={progress} />
              ))}
            </ol>
          </section>
        );
      })}

      <p className="ac-disclaimer">
        {ACADEMY_SOURCE_NOTE_TEXT} {uiText(lang, "awaitingReviewLong")}
      </p>
    </>
  );
}

function ModuleCard({
  row,
  lang,
  progress,
}: {
  row: ModuleCoverage;
  lang: Lang;
  progress: AcademyProgressMap;
}) {
  const doneCount = row.lessons.filter((lesson) => isLessonCompleted(progress[lesson.id])).length;
  return (
    <li className="ac-module" data-state={row.state}>
      <div className="ac-module-head">
        <span className="ac-module-number">{String(row.module.number).padStart(2, "0")}</span>
        <div>
          <h3 className="ac-module-title">{pick(lang, row.module.title)}</h3>
          <p className="ac-module-copy">{pick(lang, row.module.description)}</p>
        </div>
        <span className="ac-module-state">
          {row.state === "published" ? (
            doneCount > 0 ? (
              <>
                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                {doneCount}/{row.lessons.length} {uiText(lang, "completed").toLowerCase()}
              </>
            ) : (
              <>
                <BookOpen aria-hidden="true" className="size-3.5" />
                {countLabel(lang, row.lessons.length, "lesson", "पाठ")}
              </>
            )
          ) : (
            <>
              <Clock aria-hidden="true" className="size-3.5" />
              {uiText(lang, "inPreparation")}
            </>
          )}
        </span>
      </div>

      {row.state === "published" ? (
        <ul className="ac-lessons">
          {row.lessons.map((lesson) => {
            const record = progress[lesson.id];
            const done = isLessonCompleted(record);
            return (
              <li key={lesson.id}>
                <Link to="/academy" search={{ lesson: lesson.id }} className="ac-lesson-link">
                  <span className="ac-lesson-mark" data-done={done ? "true" : undefined} aria-hidden="true">
                    {done ? <CheckCircle2 /> : <BookOpen />}
                  </span>
                  <span className="ac-lesson-body">
                    <span className="ac-lesson-title">{pick(lang, lesson.title)}</span>
                    <span className="ac-lesson-meta">
                      {lesson.readingMinutes} {uiText(lang, "readingTime")} ·{" "}
                      {lesson.quiz.length} {uiText(lang, "quizzes")}
                      {record && record.totalQuestions > 0
                        ? ` · ${uiText(lang, "bestScore")} ${record.bestCorrect}/${record.totalQuestions}`
                        : ""}
                    </span>
                  </span>
                  {lesson.emergencyTopic && (
                    <span className="ac-tag ac-tag--emergency">
                      <ShieldAlert aria-hidden="true" /> Emergency
                    </span>
                  )}
                  <ArrowRight aria-hidden="true" className="ac-lesson-arrow size-4" />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="ac-prep">
          <p>{uiText(lang, "inPreparationNote")}</p>
          <p className="ac-prep-label">{uiText(lang, "syllabus")}</p>
          <ul>
            {row.module.topics.map((topic, index) => (
              <li key={index}>{pick(lang, topic)}</li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}
