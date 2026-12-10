import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  GraduationCap,
  Layers,
  Search,
  ShieldAlert,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  ACADEMY_LEVELS,
  ACADEMY_MODULES,
  ACADEMY_INVENTORY,
  ACADEMY_SOURCE_NOTE_TEXT,
  academyModuleById,
  lessonsForLevel,
} from "@/data/academy";
import {
  academyLevelProgress,
  overallAcademyProgress,
  recommendedLesson,
  recentlyViewedLessons,
  type AcademyProgressMap,
} from "@/lib/academy";
import { pick, uiText, percent, countLabel, type Lang } from "./shared";

const QUICK_SEARCHES = ["heart attack", "dil ka daura", "lakwa", "sugar", "asthma", "dengue", "seizure", "poisoning"];

interface Props {
  lang: Lang;
  progress: AcademyProgressMap;
  signedIn: boolean;
  onSearch: (query: string) => void;
}

export function AcademyHome({ lang, progress, signedIn, onSearch }: Props) {
  const [query, setQuery] = useState("");
  const overall = overallAcademyProgress(progress);
  const percents = ACADEMY_LEVELS.map((level) => academyLevelProgress(level.id, progress));
  const currentLevel =
    ACADEMY_LEVELS.find((level) => academyLevelProgress(level.id, progress).percent < 100) ??
    ACADEMY_LEVELS[ACADEMY_LEVELS.length - 1];
  const next = recommendedLesson(progress);
  const nextModule = academyModuleById(next.moduleId);
  const nextLevel = ACADEMY_LEVELS.find((level) => level.id === nextModule?.level);
  const recent = recentlyViewedLessons(progress, 4);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) onSearch(trimmed);
  };

  return (
    <>
      <section className="ac-hero" aria-labelledby="academy-title">
        <div className="ac-hero-copy">
          <span className="ll-eyebrow">
            <GraduationCap aria-hidden="true" className="size-3.5" />
            {uiText(lang, "academyName")}
          </span>
          <h1 id="academy-title" className="ac-hero-title">
            {uiText(lang, "heroTitle")}
          </h1>
          <p className="ac-hero-lead">{uiText(lang, "heroCopy")}</p>

          <form className="ac-search" role="search" onSubmit={submit}>
            <label className="ac-search-label" htmlFor="academy-search">
              {uiText(lang, "searchLabel")}
            </label>
            <div className="ac-search-row">
              <Search aria-hidden="true" className="ac-search-icon" />
              <input
                id="academy-search"
                name="q"
                type="search"
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={uiText(lang, "searchPlaceholder")}
              />
              <button type="submit" className="ac-search-button">
                {uiText(lang, "searchButton")}
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          </form>
          <div className="ac-quick">
            <span>{uiText(lang, "quickSearches")}</span>
            <ul>
              {QUICK_SEARCHES.map((term) => (
                <li key={term}>
                  <button type="button" onClick={() => onSearch(term)}>
                    {term}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="ac-hero-side">
          <div className="ac-progress-card">
            <div
              className="ac-ring"
              style={{ ["--ac-percent" as string]: `${overall.percent}%` }}
              aria-hidden="true"
            >
              <span>{overall.percent}%</span>
            </div>
            <div>
              <h2 className="ac-card-title">
                <Trophy aria-hidden="true" /> {uiText(lang, "yourProgress")}
              </h2>
              <p className="ac-figure">
                <strong>
                  {overall.completed} / {overall.lessons}
                </strong>{" "}
                {countLabel(lang, overall.lessons, "lesson", "पाठ")}
              </p>
              <p className="ac-muted">
                {uiText(lang, "currentLevel")}: <strong>{pick(lang, currentLevel.title)}</strong>
              </p>
              <dl className="ac-stats">
                <div>
                  <dt>{uiText(lang, "completed")}</dt>
                  <dd>{overall.completed}</dd>
                </div>
                <div>
                  <dt>{uiText(lang, "inProgress")}</dt>
                  <dd>{overall.inProgress}</dd>
                </div>
                <div>
                  <dt>{uiText(lang, "bookmarked")}</dt>
                  <dd>{overall.bookmarked}</dd>
                </div>
              </dl>
              <Link to="/academy" search={{ view: "progress" }} className="ll-viewall ac-inline-link">
                {uiText(lang, "viewProgress")} <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
          </div>
          <p className="ac-save-note" role="note">
            <Bookmark aria-hidden="true" className="size-4" />
            {signedIn ? uiText(lang, "savedToAccount") : uiText(lang, "savedOnDevice")}
          </p>
        </div>
      </section>

      <div className="ac-emergency" role="note">
        <ShieldAlert aria-hidden="true" />
        <div>
          <strong>{uiText(lang, "emergencyTitle")}</strong>
          <p>{uiText(lang, "emergencyCopy")}</p>
          <div className="ac-emergency-actions">
            <Link to="/emergency" className="ac-emergency-link">
              {uiText(lang, "emergencyMode")} <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
            <Link to="/saath" className="ac-emergency-link ac-emergency-link--quiet">
              {uiText(lang, "saathNumbers")}
            </Link>
          </div>
        </div>
      </div>

      <section className="ll-section" aria-labelledby="academy-next-title">
        <div className="ll-section-head">
          <h2 id="academy-next-title" className="ll-section-title">
            <Sparkles aria-hidden="true" /> {uiText(lang, "recommended")}
          </h2>
          <Link to="/academy" search={{ view: "curriculum" }} className="ll-viewall">
            {uiText(lang, "browseCurriculum")} <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        <Link
          to="/academy"
          search={{ lesson: next.id }}
          className="ac-recommend"
          aria-label={`${uiText(lang, progress[next.id] ? "continueLesson" : "startLesson")}: ${pick(lang, next.title)}`}
        >
          <span className="ac-recommend-icon" aria-hidden="true">
            <BookOpen />
          </span>
          <span className="ac-recommend-body">
            <span className="ac-recommend-kicker">
              {nextLevel ? pick(lang, nextLevel.title) : ""}
              {nextModule ? ` · ${pick(lang, nextModule.title)}` : ""}
            </span>
            <span className="ac-recommend-title">{pick(lang, next.title)}</span>
            <span className="ac-recommend-copy">{pick(lang, next.summary)}</span>
          </span>
          <span className="ac-recommend-cta">
            {uiText(lang, progress[next.id] ? "continueLesson" : "startLesson")}
            <ArrowRight aria-hidden="true" className="size-4" />
          </span>
        </Link>
      </section>

      <section className="ll-section" aria-labelledby="academy-levels-title">
        <div className="ll-section-head">
          <h2 id="academy-levels-title" className="ll-section-title">
            <Layers aria-hidden="true" /> {uiText(lang, "levels")}
          </h2>
          <span className="ac-muted">
            {ACADEMY_LEVELS.length} {uiText(lang, "levels")} · {ACADEMY_MODULES.length}{" "}
            {uiText(lang, "modules")} · {overall.lessons} {uiText(lang, "lessons")}
          </span>
        </div>
        <div className="ac-levels">
          {ACADEMY_LEVELS.map((level, index) => {
            const levelProgress = percents[index];
            const moduleCount = ACADEMY_MODULES.filter((module) => module.level === level.id).length;
            return (
              <Link
                key={level.id}
                to="/academy"
                search={{ view: "curriculum", level: level.id }}
                className="ac-level-card"
              >
                <span className="ac-level-number">{level.id}</span>
                <span className="ac-level-body">
                  <span className="ac-level-title">{pick(lang, level.title)}</span>
                  <span className="ac-level-sub">{pick(lang, level.subtitle)}</span>
                  <span className="ac-level-meta">
                    {countLabel(lang, moduleCount, "module", "मॉड्यूल")} ·{" "}
                    {countLabel(lang, levelProgress.publishedLessons, "lesson", "पाठ")}{" "}
                    {uiText(lang, "published").toLowerCase()}
                  </span>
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
                </span>
                <span className="ac-level-percent">{levelProgress.percent}%</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="ll-section" aria-labelledby="academy-recent-title">
        <div className="ll-section-head">
          <h2 id="academy-recent-title" className="ll-section-title">
            <BookOpen aria-hidden="true" /> {uiText(lang, "recentlyViewed")}
          </h2>
        </div>
        {recent.length === 0 ? (
          <p className="ac-empty">{uiText(lang, "noHistory")}</p>
        ) : (
          <ul className="ac-recent">
            {recent.map((lesson) => {
              const module = academyModuleById(lesson.moduleId);
              return (
                <li key={lesson.id}>
                  <Link to="/academy" search={{ lesson: lesson.id }} className="ac-recent-link">
                    <span className="ac-recent-title">{pick(lang, lesson.title)}</span>
                    <span className="ac-recent-meta">
                      {module ? pick(lang, module.title) : ""} · {lesson.readingMinutes}{" "}
                      {uiText(lang, "readingTime")}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="ll-section" aria-labelledby="academy-inventory-title">
        <div className="ll-section-head">
          <h2 id="academy-inventory-title" className="ll-section-title">
            <Layers aria-hidden="true" /> {uiText(lang, "inventory")}
          </h2>
        </div>
        <div className="ac-inventory">
          <p className="ac-muted">{uiText(lang, "inventoryCopy")}</p>
          <ul className="ac-inventory-list">
            <li>
              <strong>{ACADEMY_INVENTORY.levels}</strong> {uiText(lang, "levels")}
            </li>
            <li>
              <strong>{ACADEMY_INVENTORY.modules}</strong> {uiText(lang, "modulesPlanned")}
            </li>
            <li>
              <strong>{ACADEMY_INVENTORY.modulesWithLessons}</strong>{" "}
              {uiText(lang, "modulesPublished")}
            </li>
            <li>
              <strong>{ACADEMY_INVENTORY.modulesInPreparation}</strong>{" "}
              {uiText(lang, "inPreparation")}
            </li>
            <li>
              <strong>{ACADEMY_INVENTORY.lessons}</strong> {uiText(lang, "lessons")}
            </li>
            <li>
              <strong>{ACADEMY_INVENTORY.quizQuestions}</strong> {uiText(lang, "quizzes")}
            </li>
            <li>
              <strong>{ACADEMY_INVENTORY.awaitingClinicalReview}</strong>{" "}
              {uiText(lang, "awaitingReview")}
            </li>
          </ul>
          <p className="ac-note">
            <ShieldAlert aria-hidden="true" className="size-4" />
            <span>
              {uiText(lang, "awaitingReviewLong")} {ACADEMY_SOURCE_NOTE_TEXT}
            </span>
          </p>
        </div>
      </section>

      <p className="ac-disclaimer">{uiText(lang, "educationNotice")}</p>
    </>
  );
}
