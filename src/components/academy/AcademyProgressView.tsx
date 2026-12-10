import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Bookmark, CheckCircle2, Clock, RotateCcw, Trophy } from "lucide-react";
import { ACADEMY_LEVELS, academyLessonById, academyModuleById, type Lesson } from "@/data/academy";
import {
  academyLevelProgress,
  bookmarkedLessons,
  overallAcademyProgress,
  recentlyViewedLessons,
  type AcademyProgressMap,
  type AcademyRecord,
} from "@/lib/academy";
import { pick, uiText, formatDate, type Lang } from "./shared";

interface Props {
  lang: Lang;
  progress: AcademyProgressMap;
  signedIn: boolean;
  onReset: () => Promise<boolean>;
}

export function AcademyProgressView({ lang, progress, signedIn, onReset }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState("");
  const overall = overallAcademyProgress(progress);
  const attemptedLessons: Array<{ record: AcademyRecord; lesson: Lesson }> = Object.values(progress)
    .filter((record) => record.quizAttempts > 0)
    .sort((a, b) => (b.completedAt ?? b.viewedAt).localeCompare(a.completedAt ?? a.viewedAt))
    .flatMap((record) => {
      const lesson = academyLessonById(record.lessonId);
      return lesson ? [{ record, lesson }] : [];
    });
  const bookmarks = bookmarkedLessons(progress);
  const history = recentlyViewedLessons(progress, 12);

  async function reset() {
    setResetting(true);
    setMessage("");
    try {
      const ok = await onReset();
      if (ok) {
        setMessage(uiText(lang, "resetDone"));
        setConfirming(false);
      } else {
        setMessage(uiText(lang, "resetFailed"));
      }
    } finally {
      setResetting(false);
    }
  }

  return (
    <>
      <header className="ac-page-head">
        <span className="ll-eyebrow">
          <Trophy aria-hidden="true" className="size-3.5" />
          {uiText(lang, "yourProgress")}
        </span>
        <h1 className="ac-page-title">{uiText(lang, "yourProgress")}</h1>
        <p className="ac-page-copy">
          {signedIn ? uiText(lang, "savedToAccount") : uiText(lang, "savedOnDevice")}
        </p>
      </header>

      <div className="ac-stat-grid">
        <div className="ac-stat">
          <span className="ac-stat-label">{uiText(lang, "completed")}</span>
          <strong>
            {overall.completed} / {overall.lessons}
          </strong>
          <span className="ac-bar" aria-hidden="true">
            <span style={{ width: `${overall.percent}%` }} />
          </span>
        </div>
        <div className="ac-stat">
          <span className="ac-stat-label">{uiText(lang, "inProgress")}</span>
          <strong>{overall.inProgress}</strong>
        </div>
        <div className="ac-stat">
          <span className="ac-stat-label">{uiText(lang, "bookmarked")}</span>
          <strong>{overall.bookmarked}</strong>
        </div>
        <div className="ac-stat">
          <span className="ac-stat-label">{uiText(lang, "bestScore")}</span>
          <strong>
            {overall.correct} / {overall.questionsAnswered}
          </strong>
        </div>
      </div>

      <section className="ll-section" aria-labelledby="ac-progress-levels">
        <div className="ll-section-head">
          <h2 id="ac-progress-levels" className="ll-section-title">
            <Trophy aria-hidden="true" /> {uiText(lang, "levels")}
          </h2>
        </div>
        <ul className="ac-progress-levels">
          {ACADEMY_LEVELS.map((level) => {
            const levelProgress = academyLevelProgress(level.id, progress);
            return (
              <li key={level.id}>
                <div className="ac-progress-level-head">
                  <Link to="/academy" search={{ view: "curriculum", level: level.id }}>
                    {level.id}. {pick(lang, level.title)}
                  </Link>
                  <span>
                    {levelProgress.completed}/{levelProgress.publishedLessons}
                  </span>
                </div>
                <span
                  className="ac-bar"
                  role="progressbar"
                  aria-valuenow={levelProgress.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${pick(lang, level.title)} — ${levelProgress.percent}%`}
                >
                  <span style={{ width: `${levelProgress.percent}%` }} />
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="ll-section" aria-labelledby="ac-progress-quizzes">
        <div className="ll-section-head">
          <h2 id="ac-progress-quizzes" className="ll-section-title">
            <CheckCircle2 aria-hidden="true" /> {uiText(lang, "quizResults")}
          </h2>
        </div>
        {attemptedLessons.length === 0 ? (
          <p className="ac-empty">{uiText(lang, "noQuizResults")}</p>
        ) : (
          <div className="ac-table-wrap">
            <table className="ac-table ac-table--progress">
              <thead>
                <tr>
                  <th scope="col">{uiText(lang, "lessons")}</th>
                  <th scope="col">{uiText(lang, "bestScore")}</th>
                  <th scope="col">{uiText(lang, "completed")}</th>
                </tr>
              </thead>
              <tbody>
                {attemptedLessons.map(({ record, lesson }) => {
                  const module = academyModuleById(lesson.moduleId);
                  return (
                    <tr key={lesson.id}>
                      <th scope="row">
                        <Link to="/academy" search={{ lesson: lesson.id }}>
                          {pick(lang, lesson.title)}
                        </Link>
                        <span className="ac-table-sub">{module ? pick(lang, module.title) : ""}</span>
                      </th>
                      <td>
                        {record.bestCorrect}/{record.totalQuestions || 0}
                      </td>
                      <td>
                        {record.completedAt
                          ? formatDate(lang, record.completedAt)
                          : uiText(lang, "notPassed")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="ll-section" aria-labelledby="ac-progress-bookmarks">
        <div className="ll-section-head">
          <h2 id="ac-progress-bookmarks" className="ll-section-title">
            <Bookmark aria-hidden="true" /> {uiText(lang, "bookmarks")}
          </h2>
          <span className="ac-muted">{bookmarks.length}</span>
        </div>
        {bookmarks.length === 0 ? (
          <p className="ac-empty">{uiText(lang, "noBookmarks")}</p>
        ) : (
          <ul className="ac-recent">
            {bookmarks.map((lesson) => (
              <li key={lesson.id}>
                <Link to="/academy" search={{ lesson: lesson.id }} className="ac-recent-link">
                  <span className="ac-recent-title">{pick(lang, lesson.title)}</span>
                  <span className="ac-recent-meta">{pick(lang, lesson.summary)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="ll-section" aria-labelledby="ac-progress-history">
        <div className="ll-section-head">
          <h2 id="ac-progress-history" className="ll-section-title">
            <Clock aria-hidden="true" /> {uiText(lang, "history")}
          </h2>
        </div>
        {history.length === 0 ? (
          <p className="ac-empty">{uiText(lang, "noHistory")}</p>
        ) : (
          <ul className="ac-recent">
            {history.map((lesson) => {
              const record = progress[lesson.id];
              return (
                <li key={lesson.id}>
                  <Link to="/academy" search={{ lesson: lesson.id }} className="ac-recent-link">
                    <span className="ac-recent-title">{pick(lang, lesson.title)}</span>
                    <span className="ac-recent-meta">
                      {record ? formatDate(lang, record.viewedAt) : ""}
                      {record?.completedAt ? ` · ${uiText(lang, "completed")}` : ""}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="ac-danger" aria-labelledby="ac-reset-title">
        <h2 id="ac-reset-title">{uiText(lang, "resetHeading")}</h2>
        {confirming ? (
          <div className="ac-danger-confirm" role="alertdialog" aria-labelledby="ac-reset-title">
            <p>{uiText(lang, "resetConfirm")}</p>
            <div className="ac-quiz-actions">
              <button type="button" className="ac-button ac-button--danger" onClick={reset} disabled={resetting}>
                <RotateCcw aria-hidden="true" className="size-4" />
                {resetting ? "…" : uiText(lang, "resetProgress")}
              </button>
              <button
                type="button"
                className="ac-button ac-button--quiet"
                onClick={() => setConfirming(false)}
                disabled={resetting}
              >
                {uiText(lang, "cancel")}
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="ac-button ac-button--quiet" onClick={() => setConfirming(true)}>
            <RotateCcw aria-hidden="true" className="size-4" /> {uiText(lang, "resetProgress")}
          </button>
        )}
        {message && (
          <p className="ac-muted" role="status">
            {message}
          </p>
        )}
        <Link to="/academy" className="ll-viewall ac-back">
          <ArrowRight aria-hidden="true" className="size-3.5" /> {uiText(lang, "backToAcademy")}
        </Link>
      </section>

      <p className="ac-disclaimer">{uiText(lang, "educationNotice")}</p>
    </>
  );
}
