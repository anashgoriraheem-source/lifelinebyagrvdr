import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ShieldAlert,
  Stethoscope,
  TriangleAlert,
} from "lucide-react";
import {
  ACADEMY_REVIEW,
  ACADEMY_SOURCE_NOTE_TEXT,
  academyModuleById,
  academySourceById,
  type Lesson,
} from "@/data/academy";
import type { AcademyRecord } from "@/lib/academy";
import { AcademyQuiz, type QuizResult } from "./AcademyQuiz";
import { pick, uiText, formatDate, type Lang } from "./shared";

interface Props {
  lang: Lang;
  lesson: Lesson;
  record?: AcademyRecord;
  previous?: Lesson;
  next?: Lesson;
  levelTitle?: string;
  onBookmark: (bookmarked: boolean) => void;
  onQuizComplete: (result: QuizResult) => void;
}

const SECTION_IDS = [
  ["objectives", "objectives"],
  ["plain", "plainExplanation"],
  ["medical", "medicalExplanation"],
  ["symptoms", "symptoms"],
  ["diagnosis", "diagnosis"],
  ["treatment", "treatment"],
  ["prevention", "prevention"],
  ["do-now", "doNow"],
  ["avoid", "avoid"],
  ["scenario", "scenario"],
  ["terms", "terms"],
  ["takeaways", "takeaways"],
  ["assessment", "assessment"],
  ["sources", "sources"],
] as const;

export function AcademyLessonView({
  lang,
  lesson,
  record,
  previous,
  next,
  levelTitle,
  onBookmark,
  onQuizComplete,
}: Props) {
  const module = academyModuleById(lesson.moduleId);
  const bookmarked = Boolean(record?.bookmarked);
  const graded = lesson.quiz.filter((question) => question.kind !== "short-answer").length;

  return (
    <article className="ac-lesson">
      <nav className="ac-breadcrumb" aria-label={uiText(lang, "curriculum")}>
        <Link to="/academy" search={{ view: "curriculum" }}>
          {uiText(lang, "curriculum")}
        </Link>
        <ChevronDown aria-hidden="true" className="size-3.5" />
        <span>{levelTitle ?? ""}</span>
        <ChevronDown aria-hidden="true" className="size-3.5" />
        <span>{module ? pick(lang, module.title) : ""}</span>
      </nav>

      <header className="ac-lesson-head">
        <div>
          <span className="ac-review-badge">
            <ShieldAlert aria-hidden="true" className="size-3.5" />
            {uiText(lang, "awaitingReview")}
          </span>
          <h1 className="ac-lesson-title">{pick(lang, lesson.title)}</h1>
          <p className="ac-lesson-summary">{pick(lang, lesson.summary)}</p>
          <div className="ac-lesson-meta">
            <span>
              <BookOpen aria-hidden="true" className="size-4" /> {lesson.readingMinutes}{" "}
              {uiText(lang, "readingTime")}
            </span>
            <span>
              <CheckCircle2 aria-hidden="true" className="size-4" /> {lesson.quiz.length}{" "}
              {uiText(lang, "quizzes")}
            </span>
            {record?.completedAt && (
              <span className="ac-done">
                <CheckCircle2 aria-hidden="true" className="size-4" /> {uiText(lang, "completed")}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          className="ac-bookmark"
          aria-pressed={bookmarked}
          onClick={() => onBookmark(!bookmarked)}
        >
          {bookmarked ? (
            <BookmarkCheck aria-hidden="true" className="size-5" />
          ) : (
            <Bookmark aria-hidden="true" className="size-5" />
          )}
          {bookmarked ? uiText(lang, "removeBookmark") : uiText(lang, "bookmark")}
        </button>
      </header>

      <p className="ac-review-note">
        {uiText(lang, "awaitingReviewLong")} {uiText(lang, "guidanceVersion")}: {ACADEMY_REVIEW.version} ·{" "}
        {uiText(lang, "reviewedOn")}: {uiText(lang, "notReviewed")}.
      </p>

      <div className="ac-ask">
        <Link
          to="/assistant"
          search={{
            q:
              lang === "hi"
                ? `${lesson.title.hi} के बारे में क्या जानना चाहिए?`
                : `What should I know about ${lesson.title.en}?`,
          }}
          className="ac-ask-link"
        >
          <Stethoscope aria-hidden="true" className="size-4" />
          {uiText(lang, "askAssistant")}
        </Link>
        <span className="ac-ask-note">{uiText(lang, "askAssistantNote")}</span>
      </div>

      {lesson.emergencyTopic && (
        <div className="ac-emergency ac-emergency--inline" role="note">
          <ShieldAlert aria-hidden="true" />
          <div>
            <strong>{uiText(lang, "emergencyTitle")}</strong>
            <p>{uiText(lang, "emergencyCopy")}</p>
            <div className="ac-emergency-actions">
              <Link to="/emergency" className="ac-emergency-link">
                {uiText(lang, "emergencyMode")} <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="ac-lesson-layout">
        <nav className="ac-toc" aria-label={uiText(lang, "curriculum")}>
          <p className="ac-toc-title">{uiText(lang, "syllabus")}</p>
          <ol>
            {SECTION_IDS.map(([id, key]) => (
              <li key={id}>
                <a href={`#ac-${id}`}>{uiText(lang, key)}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="ac-lesson-body">
          <section id="ac-objectives" className="ac-part">
            <h2 className="ac-part-title">
              <span>01</span> {uiText(lang, "objectives")}
            </h2>
            <ul className="ac-bullets">
              {lesson.objectives.map((objective, index) => (
                <li key={index}>{pick(lang, objective)}</li>
              ))}
            </ul>
            <div className="ac-why">
              <h3>{uiText(lang, "whyItMatters")}</h3>
              <p>{pick(lang, lesson.whyItMatters)}</p>
            </div>
          </section>

          <section id="ac-plain" className="ac-part">
            <h2 className="ac-part-title">
              <span>02</span> {uiText(lang, "plainExplanation")}
            </h2>
            {lesson.plain.map((paragraph, index) => (
              <p key={index}>{pick(lang, paragraph)}</p>
            ))}
          </section>

          <section id="ac-medical" className="ac-part">
            <h2 className="ac-part-title">
              <span>03</span> {uiText(lang, "medicalExplanation")}
            </h2>
            <h3>{uiText(lang, "definition")}</h3>
            <p>{pick(lang, lesson.definition)}</p>
            <h3>{uiText(lang, "anatomy")}</h3>
            <p>{pick(lang, lesson.anatomy)}</p>
            <h3>{uiText(lang, "causes")}</h3>
            <ul className="ac-bullets">
              {lesson.causes.map((cause, index) => (
                <li key={index}>{pick(lang, cause)}</li>
              ))}
            </ul>
            {lesson.types?.length ? (
              <>
                <h3>{uiText(lang, "types")}</h3>
                <ul className="ac-bullets">
                  {lesson.types.map((type, index) => (
                    <li key={index}>{pick(lang, type)}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>

          <section id="ac-symptoms" className="ac-part">
            <h2 className="ac-part-title">
              <span>04</span> {uiText(lang, "symptoms")}
            </h2>
            <div className="ac-symptom-grid">
              <SymptomGroup lang={lang} tone="common" title={uiText(lang, "commonSymptoms")} items={lesson.symptoms.common} />
              <SymptomGroup
                lang={lang}
                tone="less"
                title={uiText(lang, "lessCommonSymptoms")}
                items={lesson.symptoms.lessCommon}
              />
              <SymptomGroup
                lang={lang}
                tone="serious"
                title={uiText(lang, "seriousSymptoms")}
                items={lesson.symptoms.serious}
              />
              <SymptomGroup
                lang={lang}
                tone="emergency"
                title={uiText(lang, "emergencySymptoms")}
                items={lesson.symptoms.emergency}
              />
            </div>
          </section>

          <ListSection id="ac-diagnosis" number="05" title={uiText(lang, "diagnosis")} items={lesson.diagnosis} lang={lang} />
          <ListSection id="ac-treatment" number="06" title={uiText(lang, "treatment")} items={lesson.treatment} lang={lang} />
          <ListSection id="ac-prevention" number="07" title={uiText(lang, "prevention")} items={lesson.prevention} lang={lang} />
          <ListSection id="ac-do-now" number="08" title={uiText(lang, "doNow")} items={lesson.doNow} lang={lang} tone="do" />
          <ListSection id="ac-avoid" number="09" title={uiText(lang, "avoid")} items={lesson.avoid} lang={lang} tone="avoid" />

          <section id="ac-scenario" className="ac-part">
            <h2 className="ac-part-title">
              <span>10</span> {uiText(lang, "scenario")}
            </h2>
            <div className="ac-scenario">
              <h3>{pick(lang, lesson.scenario.title)}</h3>
              <p>{pick(lang, lesson.scenario.body)}</p>
              <p className="ac-scenario-takeaway">
                <Stethoscope aria-hidden="true" className="size-4" />
                {pick(lang, lesson.scenario.takeaway)}
              </p>
            </div>
          </section>

          <section id="ac-terms" className="ac-part">
            <h2 className="ac-part-title">
              <span>11</span> {uiText(lang, "terms")}
            </h2>
            <div className="ac-table-wrap">
              <table className="ac-table">
                <thead>
                  <tr>
                    <th scope="col">{uiText(lang, "terms")}</th>
                    <th scope="col">{uiText(lang, "plainExplanation")}</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.terms.map((term, index) => (
                    <tr key={index}>
                      <th scope="row">{pick(lang, term.term)}</th>
                      <td>{pick(lang, term.meaning)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="ac-takeaways" className="ac-part">
            <h2 className="ac-part-title">
              <span>12</span> {uiText(lang, "takeaways")}
            </h2>
            <ul className="ac-takeaways">
              {lesson.takeaways.map((takeaway, index) => (
                <li key={index}>
                  <CheckCircle2 aria-hidden="true" className="size-4" />
                  {pick(lang, takeaway)}
                </li>
              ))}
            </ul>
          </section>

          <section id="ac-assessment" className="ac-part">
            <h2 className="ac-part-title">
              <span>13</span> {uiText(lang, "assessment")}
            </h2>
            <p className="ac-muted">
              {lesson.quiz.length} {uiText(lang, "quizzes")} · {graded}{" "}
              {uiText(lang, "questionsGraded")} · {uiText(lang, "quizPassNote")}
            </p>
            <AcademyQuiz lang={lang} lesson={lesson} record={record} onComplete={onQuizComplete} />
          </section>

          <section id="ac-sources" className="ac-part">
            <h2 className="ac-part-title">
              <span>14</span> {uiText(lang, "sources")}
            </h2>
            <p className="ac-muted">{uiText(lang, "sourceNote")}</p>
            <ul className="ac-sources">
              {lesson.sourceIds.map((sourceId) => {
                const source = academySourceById(sourceId);
                if (!source) return null;
                return (
                  <li key={sourceId}>
                    <a href={source.url} target="_blank" rel="noopener noreferrer">
                      <span className="ac-source-title">{source.title}</span>
                      <span className="ac-source-meta">
                        {source.publisher} · {source.jurisdiction} ·{" "}
                        {source.reviewed
                          ? `${uiText(lang, "reviewedOn")} ${formatDate(lang, source.reviewed)}`
                          : uiText(lang, "sourceUnchecked")}
                      </span>
                      <ExternalLink aria-hidden="true" className="size-4" />
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="ac-review-box">
              <TriangleAlert aria-hidden="true" />
              <p>
                {ACADEMY_SOURCE_NOTE_TEXT} {uiText(lang, "awaitingReviewLong")}
              </p>
            </div>
          </section>

          <nav className="ac-lesson-nav" aria-label={uiText(lang, "curriculum")}>
            {previous ? (
              <Link to="/academy" search={{ lesson: previous.id }} className="ac-lesson-nav-link">
                <ArrowLeft aria-hidden="true" className="size-4" />
                <span>
                  <span className="ac-lesson-nav-label">{uiText(lang, "previousLesson")}</span>
                  <span className="ac-lesson-nav-title">{pick(lang, previous.title)}</span>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link to="/academy" search={{ lesson: next.id }} className="ac-lesson-nav-link ac-lesson-nav-link--next">
                <span>
                  <span className="ac-lesson-nav-label">{uiText(lang, "nextLesson")}</span>
                  <span className="ac-lesson-nav-title">{pick(lang, next.title)}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </nav>

          <Link to="/academy" search={{ view: "curriculum" }} className="ll-viewall ac-back">
            <ArrowLeft aria-hidden="true" className="size-3.5" /> {uiText(lang, "backToCurriculum")}
          </Link>
        </div>
      </div>
    </article>
  );
}

function ListSection({
  id,
  number,
  title,
  items,
  lang,
  tone,
}: {
  id: string;
  number: string;
  title: string;
  items: Lesson["diagnosis"];
  lang: Lang;
  tone?: "do" | "avoid";
}) {
  return (
    <section id={id} className="ac-part">
      <h2 className="ac-part-title">
        <span>{number}</span> {title}
      </h2>
      <ul className={`ac-bullets${tone ? ` ac-bullets--${tone}` : ""}`}>
        {items.map((item, index) => (
          <li key={index}>{pick(lang, item)}</li>
        ))}
      </ul>
    </section>
  );
}

function SymptomGroup({
  lang,
  tone,
  title,
  items,
}: {
  lang: Lang;
  tone: "common" | "less" | "serious" | "emergency";
  title: string;
  items: Lesson["symptoms"]["common"];
}) {
  return (
    <div className="ac-symptom" data-tone={tone}>
      <h3>{title}</h3>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{pick(lang, item)}</li>
        ))}
      </ul>
      {tone === "emergency" && (
        <Link to="/emergency" className="ac-emergency-link">
          {uiText(lang, "emergencyMode")} <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      )}
    </div>
  );
}
