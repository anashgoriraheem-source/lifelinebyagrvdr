import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HeartPulse,
  HelpCircle,
  Lightbulb,
  ListChecks,
  BookOpen,
  ShieldAlert,
  Stethoscope,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  ACADEMY_REVIEW,
  ACADEMY_SOURCE_NOTE_TEXT,
  academySourceById,
  type Bi,
  type Lesson,
  type LessonTerm,
  type QuizAnswer,
} from "@/data/academy";
import type { Academy2Profile, AssessmentOutcome } from "@/lib/academy2";
import { lessonView } from "@/lib/academy2";
import { ANATOMY_ORGANS } from "@/data/academy/v2/anatomy";
import { domainForLesson } from "@/data/academy/v3/domains";
import { formatDate } from "../shared";
import { AssessmentRunner } from "./AssessmentRunner";
import { Lifey, LifeySay } from "./Lifey";
import { useLifeyCue } from "./lifey/LifeyStage";
import { MedicalArt, artTopicForLesson } from "./MedicalArt";
import { ProgressRing } from "./ProgressRing";
import { Bar, Chip, MasteryChip, ReviewNote, label, tx, type Lang } from "./ui";

/**
 * The fourteen-part lesson. The same shape every time: what you will learn,
 * why it matters, the science, where it happens, causes, signs, danger signs,
 * what to do, what never to do, professional care, prevention, the knowledge
 * check, a scenario and the summary. Terminology is tappable throughout.
 */

interface Props {
  lang: Lang;
  lesson: Lesson;
  profile: Academy2Profile;
  worldTitle: string;
  unitTitle: string;
  onFinish: (answers: Record<string, QuizAnswer | undefined>) => AssessmentOutcome;
  onBookmark: (bookmarked: boolean) => void;
  onOpenLesson: (lessonId: string) => void;
  onBack: () => void;
  nextLessonId?: string;
  previousLessonId?: string;
  onExploreBody?: () => void;
}

type Phase = "read" | "assess" | "result";

/** The reference lesson rail: five tabs that jump to the real lesson parts. */
const LESSON_TABS: { key: string; id: string; icon: LucideIcon; en: string; hi: string }[] = [
  { key: "overview", id: "objectives", icon: BookOpen, en: "Overview", hi: "अवलोकन" },
  { key: "diagram", id: "body", icon: HeartPulse, en: "Diagram", hi: "चित्र" },
  { key: "facts", id: "summary", icon: ListChecks, en: "Key Facts", hi: "मुख्य तथ्य" },
  { key: "example", id: "scenario", icon: Lightbulb, en: "Real-Life Example", hi: "वास्तविक उदाहरण" },
  { key: "quiz", id: "check", icon: HelpCircle, en: "Quiz", hi: "प्रश्नोत्तरी" },
];

export function LessonView({
  lang,
  lesson,
  profile,
  worldTitle,
  unitTitle,
  onFinish,
  onBookmark,
  onOpenLesson,
  onBack,
  nextLessonId,
  previousLessonId,
  onExploreBody,
}: Props) {
  const [phase, setPhase] = useState<Phase>("read");
  const [outcome, setOutcome] = useState<AssessmentOutcome | null>(null);
  const emitLifey = useLifeyCue();

  // Finishing a chapter is a real milestone: celebrate it, and let a newly
  // earned badge take over (it outranks the chapter reaction in the engine).
  useEffect(() => {
    if (phase !== "result" || !outcome) return;
    emitLifey("chapter-complete");
    if (outcome.newAchievements.length > 0) emitLifey("achievement");
  }, [phase, outcome, emitLifey]);
  const [activeTerm, setActiveTerm] = useState<LessonTerm | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const view = lessonView(profile, lesson);
  const masteryPercent = view.completion?.mastery ?? 0;
  const bookmarked = Boolean(profile.bookmarks[lesson.id]);
  const bodyOrgans = ANATOMY_ORGANS.filter((organ) => organ.lessonId === lesson.id);

  const termsByText = useMemo(() => lesson.terms, [lesson.terms]);
  const pick = (term: LessonTerm) => setActiveTerm(term);

  const sections = [
    { id: "objectives", title: label(lang, "objectives") },
    { id: "why", title: label(lang, "whyItMatters") },
    { id: "science", title: label(lang, "science") },
    { id: "body", title: label(lang, "inTheBody") },
    { id: "causes", title: label(lang, "causes") },
    { id: "signs", title: label(lang, "signs") },
    { id: "danger", title: label(lang, "dangerSigns") },
    { id: "do", title: label(lang, "whatToDo") },
    { id: "never", title: label(lang, "neverDo") },
    { id: "professionals", title: label(lang, "howProfessionals") },
    { id: "prevention", title: label(lang, "prevention") },
    { id: "check", title: label(lang, "knowledgeCheck") },
    { id: "scenario", title: label(lang, "scenario") },
    { id: "summary", title: label(lang, "summary") },
  ];

  return (
    <article className="ac2-lesson">
      <header className="lal-bar">
        <button type="button" className="lal-back" onClick={onBack}>
          <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "backToPath")}
        </button>
        <div className="lal-bar-copy">
          <h1>{tx(lang, lesson.title)}</h1>
          <p>
            {worldTitle} · {unitTitle}
          </p>
        </div>
        <div className="lal-chapter">
          <span className="lal-chapter-label">
            {label(lang, "chapters")} · {masteryPercent}%
          </span>
          <span
            className="lal-chapter-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={masteryPercent}
            aria-label={label(lang, "levelProgress")}
          >
            <i style={{ width: `${masteryPercent}%` }} />
          </span>
        </div>
        <div className="lal-arrows">
          <button
            type="button"
            disabled={!previousLessonId}
            aria-label={lang === "hi" ? "पिछला अध्याय" : "Previous chapter"}
            onClick={() => previousLessonId && onOpenLesson(previousLessonId)}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            disabled={!nextLessonId}
            aria-label={lang === "hi" ? "अगला अध्याय" : "Next chapter"}
            onClick={() => nextLessonId && onOpenLesson(nextLessonId)}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
        <button
          type="button"
          className="lal-bookmark"
          aria-pressed={bookmarked}
          onClick={() => onBookmark(!bookmarked)}
        >
          {bookmarked ? (
            <BookmarkCheck aria-hidden="true" className="size-4" />
          ) : (
            <Bookmark aria-hidden="true" className="size-4" />
          )}
          <span>{bookmarked ? label(lang, "bookmarked") : label(lang, "bookmark")}</span>
        </button>
      </header>

      <div className="lal-stage">
        <nav className="lal-tabs" aria-label={lang === "hi" ? "पाठ सामग्री" : "Lesson contents"}>
          {LESSON_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <a
                key={tab.key}
                href={`#ac2-${tab.id}`}
                className="lal-tab"
                data-active={activeTab === tab.key || undefined}
                onClick={() => setActiveTab(tab.key)}
              >
                <Icon aria-hidden="true" className="size-4" />
                <span>{lang === "hi" ? tab.hi : tab.en}</span>
              </a>
            );
          })}
          <button type="button" className="lal-take-quiz" onClick={() => setPhase("assess")}>
            {lang === "hi" ? "प्रश्नोत्तरी शुरू करें" : "Take Quiz"}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </button>
        </nav>

        <div className="lal-diagram">
          <MedicalArt topic={artTopicForLesson(lesson.id)} title={tx(lang, lesson.title)} />
          <div className="lal-diagram-foot">
            <Chip tone="amber">{label(lang, "reviewStatus")}</Chip>
            <span>
              {domainForLesson(lesson.id)
                ? tx(lang, domainForLesson(lesson.id)!.title)
                : tx(lang, lesson.title)}
            </span>
          </div>
        </div>

        <div className="lal-about">
          <h2>{lang === "hi" ? "इस पाठ के बारे में" : "About this lesson"}</h2>
          <p>{tx(lang, lesson.summary)}</p>
          <div className="lal-fact">
            <span className="lal-fact-icon" aria-hidden="true">
              <Lightbulb className="size-4" />
            </span>
            <div>
              <strong>{lang === "hi" ? "क्या आप जानते हैं?" : "Did You Know?"}</strong>
              <p>{tx(lang, lesson.takeaways[0] ?? lesson.summary)}</p>
            </div>
          </div>
          <div className="lal-about-meta">
            <MasteryChip lang={lang} state={view.mastery} />
            <span>
              {lesson.readingMinutes} {label(lang, "minutes")}
            </span>
            <span>
              {lesson.quiz.length} {label(lang, "questions")}
            </span>
            {view.completed && (
              <Chip tone="green">
                <CheckCircle2 aria-hidden="true" className="size-3.5" /> {label(lang, "lessonComplete")}
              </Chip>
            )}
          </div>
          <div className="lal-about-actions">
            {bodyOrgans.length > 0 && onExploreBody && (
              <button type="button" className="lah-btn lah-btn-ghost" onClick={onExploreBody}>
                <Stethoscope aria-hidden="true" className="size-4" /> {label(lang, "exploreInBody")}
              </button>
            )}
            {nextLessonId && (
              <button
                type="button"
                className="lah-btn lah-btn-primary"
                onClick={() => onOpenLesson(nextLessonId)}
              >
                {lang === "hi" ? "अगला" : "Next"} <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            )}
          </div>
          <Lifey mood="teaching" size={92} className="lal-lifey" />
        </div>
      </div>

      <div className="lal-foot">
        <svg viewBox="0 0 320 30" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path
            d="M0 15h96l9-10 10 20 10-24 11 28 10-20 8 6h64l7-7 7 13 7-16 8 20 7-11h66"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span>
          {lang === "hi"
            ? "केवल शिक्षा। आपातकाल में 112 पर कॉल करें।"
            : "Education only. In an emergency, call 112."}
        </span>
      </div>

      <ReviewNote lang={lang} />

      <div className="la-lesson-guide">
        <LifeySay lang={lang} mood={lesson.emergencyTopic ? "focused" : "teaching"} size={112} text={label(lang, "lifeyLessonHint")} />
        {bodyOrgans.length > 0 && onExploreBody && (
          <button type="button" className="la-btn la-btn-ghost la-body-link" onClick={onExploreBody}>
            <Stethoscope aria-hidden="true" className="size-4" /> {label(lang, "exploreInBody")}
            <span className="la-hint">
              {bodyOrgans
                .slice(0, 2)
                .map((organ) => tx(lang, organ.name))
                .join(" · ")}
            </span>
          </button>
        )}
      </div>

      <div className="ac2-lesson-actions">
        <a className="ac2-btn" href="/emergency">
          <ShieldAlert aria-hidden="true" className="size-4" /> {label(lang, "emergencyNow")}
        </a>
        <a className="ac2-btn" href="/guide">
          {label(lang, "firstAid")}
        </a>
        <span className="ac2-hint">{label(lang, "tapTerm")}</span>
      </div>

      {activeTerm && (
        <aside className="ac2-term-panel" role="dialog" aria-label={tx(lang, activeTerm.term)}>
          <div>
            <strong>{tx(lang, activeTerm.term)}</strong>
            <p>{tx(lang, activeTerm.meaning)}</p>
          </div>
          <button type="button" className="ac2-icon-btn" onClick={() => setActiveTerm(null)} aria-label={label(lang, "close")}>
            <X aria-hidden="true" className="size-4" />
          </button>
        </aside>
      )}

      {phase === "read" && (
        <div className="ac2-lesson-layout">
          <nav className="ac2-toc" aria-label={label(lang, "learningPath")}>
            <ol>
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#ac2-${section.id}`}>
                    <span>{String(index + 1).padStart(2, "0")}</span> {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="ac2-lesson-body">
            <section id="ac2-objectives" className="ac2-part">
              <h2>{label(lang, "objectives")}</h2>
              <ul className="ac2-bullets">
                {lesson.objectives.map((objective, index) => (
                  <li key={index}>
                    <TermsText lang={lang} text={objective} terms={termsByText} onPick={pick} />
                  </li>
                ))}
              </ul>
            </section>

            <section id="ac2-why" className="ac2-part">
              <h2>{label(lang, "whyItMatters")}</h2>
              <p>
                <TermsText lang={lang} text={lesson.whyItMatters} terms={termsByText} onPick={pick} />
              </p>
            </section>

            <section id="ac2-science" className="ac2-part">
              <h2>{label(lang, "science")}</h2>
              {lesson.plain.map((paragraph, index) => (
                <p key={index}>
                  <TermsText lang={lang} text={paragraph} terms={termsByText} onPick={pick} />
                </p>
              ))}
              <p>
                <TermsText lang={lang} text={lesson.definition} terms={termsByText} onPick={pick} />
              </p>
            </section>

            <section id="ac2-body" className="ac2-part">
              <h2>{label(lang, "inTheBody")}</h2>
              <p>
                <TermsText lang={lang} text={lesson.anatomy} terms={termsByText} onPick={pick} />
              </p>
            </section>

            <section id="ac2-causes" className="ac2-part">
              <h2>{label(lang, "causes")}</h2>
              <ul className="ac2-bullets">
                {lesson.causes.map((cause, index) => (
                  <li key={index}>
                    <TermsText lang={lang} text={cause} terms={termsByText} onPick={pick} />
                  </li>
                ))}
              </ul>
              {lesson.types?.length ? (
                <>
                  <h3>{lang === "hi" ? "प्रकार" : "Types"}</h3>
                  <ul className="ac2-bullets">
                    {lesson.types.map((type, index) => (
                      <li key={index}>
                        <TermsText lang={lang} text={type} terms={termsByText} onPick={pick} />
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>

            <section id="ac2-signs" className="ac2-part">
              <h2>{label(lang, "signs")}</h2>
              <div className="ac2-signs">
                <SignGroup
                  lang={lang}
                  title={lang === "hi" ? "आम संकेत" : "Common signs"}
                  tone="common"
                  items={lesson.symptoms.common}
                  terms={termsByText}
                  onPick={pick}
                />
                <SignGroup
                  lang={lang}
                  title={lang === "hi" ? "कम आम संकेत" : "Less common signs"}
                  tone="less"
                  items={lesson.symptoms.lessCommon}
                  terms={termsByText}
                  onPick={pick}
                />
              </div>
            </section>

            <section id="ac2-danger" className="ac2-part" data-tone="danger">
              <h2>{label(lang, "dangerSigns")}</h2>
              <div className="ac2-signs">
                <SignGroup
                  lang={lang}
                  title={lang === "hi" ? "गंभीर संकेत" : "Serious signs"}
                  tone="serious"
                  items={lesson.symptoms.serious}
                  terms={termsByText}
                  onPick={pick}
                />
                <SignGroup
                  lang={lang}
                  title={lang === "hi" ? "आपातकालीन संकेत" : "Emergency signs"}
                  tone="emergency"
                  items={lesson.symptoms.emergency}
                  terms={termsByText}
                  onPick={pick}
                />
              </div>
              <div className="ac2-emergency-inline">
                <ShieldAlert aria-hidden="true" className="size-4" />
                <p>{label(lang, "emergencyBody")}</p>
                <a className="ac2-btn ac2-btn-danger" href="tel:112">
                  {label(lang, "call112")}
                </a>
              </div>
            </section>

            <section id="ac2-do" className="ac2-part" data-tone="calm">
              <h2>{label(lang, "whatToDo")}</h2>
              <ul className="ac2-bullets ac2-bullets-do">
                {lesson.doNow.map((item, index) => (
                  <li key={index}>
                    <CheckCircle2 aria-hidden="true" className="size-4" />
                    <TermsText lang={lang} text={item} terms={termsByText} onPick={pick} />
                  </li>
                ))}
              </ul>
            </section>

            <section id="ac2-never" className="ac2-part" data-tone="danger">
              <h2>{label(lang, "neverDo")}</h2>
              <ul className="ac2-bullets ac2-bullets-avoid">
                {lesson.avoid.map((item, index) => (
                  <li key={index}>
                    <X aria-hidden="true" className="size-4" />
                    <TermsText lang={lang} text={item} terms={termsByText} onPick={pick} />
                  </li>
                ))}
              </ul>
            </section>

            <details id="ac2-professionals" className="ac2-part la-expand" open>
              <summary>
                <h2>{label(lang, "howProfessionals")}</h2>
              </summary>
              <h3>{lang === "hi" ? "जाँच" : "Assessment"}</h3>
              <ul className="ac2-bullets">
                {lesson.diagnosis.map((item, index) => (
                  <li key={index}>
                    <TermsText lang={lang} text={item} terms={termsByText} onPick={pick} />
                  </li>
                ))}
              </ul>
              <h3>{lang === "hi" ? "देखभाल" : "Care"}</h3>
              <ul className="ac2-bullets">
                {lesson.treatment.map((item, index) => (
                  <li key={index}>
                    <TermsText lang={lang} text={item} terms={termsByText} onPick={pick} />
                  </li>
                ))}
              </ul>
              <p className="ac2-hint">
                {lang === "hi"
                  ? "यह किसी दवा, खुराक या इलाज की सलाह नहीं है।"
                  : "This is never a prescription, dose or treatment recommendation."}
              </p>
            </details>

            <details id="ac2-prevention" className="ac2-part la-expand" open>
              <summary>
                <h2>{label(lang, "prevention")}</h2>
              </summary>
              <ul className="ac2-bullets">
                {lesson.prevention.map((item, index) => (
                  <li key={index}>
                    <TermsText lang={lang} text={item} terms={termsByText} onPick={pick} />
                  </li>
                ))}
              </ul>
            </details>

            <aside className="la-checkpoint" aria-label={lang === "hi" ? "जाँच बिंदु" : "Checkpoint"}>
              <span className="la-checkpoint-mark" aria-hidden="true">
                <Stethoscope className="size-4" />
              </span>
              <div>
                <strong>{lang === "hi" ? "जाँच बिंदु" : "Checkpoint"}</strong>
                <p>
                  {lang === "hi"
                    ? "आगे बढ़ने से पहले सुनिश्चित करें कि आप खतरे के संकेत पहचान सकते हैं और सुरक्षित कदम बता सकते हैं।"
                    : "Before you move on, make sure you can name the danger signs and the safe first steps."}
                </p>
              </div>
              <a className="la-btn la-btn-small la-btn-ghost" href="#ac2-summary">
                {lang === "hi" ? "सारांश देखें" : "Review summary"} <ArrowRight aria-hidden="true" className="size-3.5" />
              </a>
            </aside>

            <section id="ac2-check" className="ac2-part">
              <h2>{label(lang, "knowledgeCheck")}</h2>
              <p className="ac2-hint">{label(lang, "shuffleHint")}</p>
              <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => setPhase("assess")}>
                {label(lang, "startLesson")} · {lesson.quiz.length} {label(lang, "questions")}
              </button>
              {view.completion && (
                <p className="ac2-hint">
                  {lang === "hi" ? "सर्वश्रेष्ठ अंक" : "Best score"}: {view.completion.mastery}% ·{" "}
                  {view.completion.bestCorrect}/{view.completion.totalQuestions} {label(lang, "questions")}
                </p>
              )}
            </section>

            <section id="ac2-scenario" className="ac2-part">
              <h2>{label(lang, "scenario")}</h2>
              <div className="ac2-scenario">
                <h3>{tx(lang, lesson.scenario.title)}</h3>
                <p>
                  <TermsText lang={lang} text={lesson.scenario.body} terms={termsByText} onPick={pick} />
                </p>
                <p className="ac2-scenario-takeaway">
                  <Stethoscope aria-hidden="true" className="size-4" /> {tx(lang, lesson.scenario.takeaway)}
                </p>
              </div>
            </section>

            <section id="ac2-summary" className="ac2-part">
              <h2>{label(lang, "summary")}</h2>
              <h3>{label(lang, "takeaways")}</h3>
              <ul className="ac2-takeaways">
                {lesson.takeaways.map((takeaway, index) => (
                  <li key={index}>
                    <CheckCircle2 aria-hidden="true" className="size-4" /> {tx(lang, takeaway)}
                  </li>
                ))}
              </ul>
              <h3>{label(lang, "terms")}</h3>
              <dl className="ac2-terms-list">
                {lesson.terms.map((term, index) => (
                  <div key={index}>
                    <dt>{tx(lang, term.term)}</dt>
                    <dd>{tx(lang, term.meaning)}</dd>
                  </div>
                ))}
              </dl>
              <h3>{label(lang, "sources")}</h3>
              <ul className="ac2-sources">
                {lesson.sourceIds.map((sourceId) => {
                  const source = academySourceById(sourceId);
                  if (!source) return null;
                  return (
                    <li key={sourceId}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer">
                        <span>{source.title}</span>
                        <span className="ac2-hint">
                          {source.publisher} · {source.jurisdiction} ·{" "}
                          {source.reviewed ? formatDate(lang, source.reviewed) : label(lang, "notYet")}
                        </span>
                        <ExternalLink aria-hidden="true" className="size-4" />
                      </a>
                    </li>
                  );
                })}
              </ul>
              <div className="ac2-review-box">
                <TriangleAlert aria-hidden="true" className="size-4" />
                <p>
                  {ACADEMY_SOURCE_NOTE_TEXT} ({lang === "hi" ? "मार्गदर्शन संस्करण" : "Guidance version"}{" "}
                  {ACADEMY_REVIEW.version})
                </p>
              </div>
            </section>

            <div className="ac2-lesson-foot la-lesson-foot">
              <button type="button" className="la-btn la-btn-ghost" onClick={onBack}>
                <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "backToPath")}
              </button>
              <button
                type="button"
                className="la-btn la-btn-ghost"
                disabled={!previousLessonId}
                onClick={() => previousLessonId && onOpenLesson(previousLessonId)}
              >
                <ArrowLeft aria-hidden="true" className="size-4" /> {lang === "hi" ? "पिछला अध्याय" : "Previous chapter"}
              </button>
              <button type="button" className="la-btn la-btn-primary" onClick={() => setPhase("assess")}>
                {label(lang, "knowledgeCheck")} <ArrowRight aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                className="la-btn la-btn-ghost"
                disabled={!nextLessonId}
                onClick={() => nextLessonId && onOpenLesson(nextLessonId)}
              >
                {lang === "hi" ? "अगला अध्याय" : "Next chapter"} <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === "assess" && (
        <section className="ac2-part ac2-assessment">
          <h2>{label(lang, "knowledgeCheck")}</h2>
          <p className="ac2-hint">
            {lang === "hi"
              ? "हर उत्तर के बाद सही और गलत की व्याख्या मिलेगी। पूरा होने पर समझ दर्ज होगी।"
              : "Every answer explains what was right or wrong. Mastery is recorded when you finish."}
          </p>
          <AssessmentRunner
            lang={lang}
            lesson={lesson}
            onFinish={(answers) => {
              const result = onFinish(answers);
              setOutcome(result);
              setPhase("result");
            }}
          />
        </section>
      )}

      {phase === "result" && outcome && (
        <section className="ac2-part ac2-result">
          <h2>{label(lang, "yourResult")}</h2>
          <div className="la-result-guide">
            <LifeySay
              lang={lang}
              mood={outcome.result.passed ? "celebrating" : "encouraging"}
              size={118}
              text={outcome.result.passed ? label(lang, "lifeyCelebrate") : label(lang, "lifeyEncourage")}
            />
          </div>
          <div className="la-result-score">
            <ProgressRing
              value={outcome.result.percent}
              size={148}
              tone={outcome.result.passed ? "gold" : "crimson"}
              label={label(lang, "mastery")}
            >
              <strong>{outcome.result.percent}%</strong>
            </ProgressRing>
            <div>
              <p className="ac2-big-number">
                {outcome.result.percent}%
                <span>
                  {" "}
                  · {outcome.result.correct}/{outcome.result.total} {label(lang, "questions")}
                </span>
              </p>
              <Bar value={outcome.result.percent} label={label(lang, "mastery")} />
            </div>
          </div>
          <div className="ac2-result-chips">
            <Chip tone={outcome.result.passed ? "green" : "amber"}>
              {outcome.result.passed ? label(lang, "passed") : label(lang, "notPassed")}
            </Chip>
            {outcome.result.mastered && <Chip tone="green">{label(lang, "mastered")}</Chip>}
            {outcome.result.selfCheckedQuestionIds.length > 0 && (
              <Chip tone="neutral">{label(lang, "selfChecked")}</Chip>
            )}
            {outcome.xpAwarded > 0 && (
              <Chip tone="gold">
                +{outcome.xpAwarded} {label(lang, "xpEarned")}
              </Chip>
            )}
          </div>
          {outcome.newAchievements.length > 0 && (
            <p className="ac2-badge-line">
              ★ {label(lang, "newBadge")}: {outcome.newAchievements.join(", ")}
            </p>
          )}
          {outcome.result.wrongQuestionIds.length > 0 && (
            <p className="ac2-hint">
              {lang === "hi"
                ? `${outcome.result.wrongQuestionIds.length} प्रश्न दोहराव में जुड़ गए हैं।`
                : `${outcome.result.wrongQuestionIds.length} question(s) were added to your revision schedule.`}
            </p>
          )}
          <div className="ac2-lesson-foot">
            <button
              type="button"
              className="ac2-btn"
              onClick={() => {
                setOutcome(null);
                setPhase("assess");
              }}
            >
              {label(lang, "tryAgain")}
            </button>
            <button
              type="button"
              className="ac2-btn"
              onClick={() => {
                setOutcome(null);
                setPhase("read");
              }}
            >
              {label(lang, "reviewLesson")}
            </button>
            <button
              type="button"
              className="ac2-btn ac2-btn-primary"
              disabled={!nextLessonId}
              onClick={() => nextLessonId && onOpenLesson(nextLessonId)}
            >
              {label(lang, "nextLesson")} <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </section>
      )}
    </article>
  );
}

function SignGroup({
  lang,
  title,
  tone,
  items,
  terms,
  onPick,
}: {
  lang: Lang;
  title: string;
  tone: "common" | "less" | "serious" | "emergency";
  items: Bi[];
  terms: LessonTerm[];
  onPick: (term: LessonTerm) => void;
}) {
  return (
    <div className="ac2-sign-group" data-tone={tone}>
      <h3>{title}</h3>
      <ul>
        {items.map((item, index) => (
          <li key={index}>
            <TermsText lang={lang} text={item} terms={terms} onPick={onPick} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Renders a paragraph with its lesson terms tappable. Matching is
 * case-insensitive and longest-first so "blood pressure" wins over "blood".
 * The original sentence is never rewritten.
 */
export function TermsText({
  lang,
  text,
  terms,
  onPick,
}: {
  lang: Lang;
  text: Bi;
  terms: LessonTerm[];
  onPick: (term: LessonTerm) => void;
}) {
  const value = text[lang];
  const matches = useMemo(() => {
    const usable = terms
      .map((term) => ({ term, label: term.term[lang].trim() }))
      .filter((entry) => entry.label.length >= 3)
      .sort((a, b) => b.label.length - a.label.length);
    if (usable.length === 0) return [] as Array<{ start: number; end: number; entry: (typeof usable)[number] }>;
    const lower = value.toLowerCase();
    const taken: Array<{ start: number; end: number; entry: (typeof usable)[number] }> = [];
    const overlaps = (start: number, end: number) =>
      taken.some((row) => start < row.end && end > row.start);
    for (const entry of usable) {
      const needle = entry.label.toLowerCase();
      let index = lower.indexOf(needle);
      while (index >= 0) {
        const end = index + needle.length;
        const boundaryBefore = index === 0 || !/[a-z0-9\u0900-\u097f]/i.test(lower[index - 1]);
        const boundaryAfter = end === lower.length || !/[a-z0-9\u0900-\u097f]/i.test(lower[end]);
        if (boundaryBefore && boundaryAfter && !overlaps(index, end)) {
          taken.push({ start: index, end, entry });
        }
        index = lower.indexOf(needle, index + needle.length);
      }
    }
    return taken.sort((a, b) => a.start - b.start);
  }, [value, terms, lang]);

  if (matches.length === 0) return <>{value}</>;

  const nodes: ReactNode[] = [];
  let cursor = 0;
  matches.forEach((match, index) => {
    if (match.start > cursor) nodes.push(value.slice(cursor, match.start));
    nodes.push(
      <button
        type="button"
        key={`${match.start}-${index}`}
        className="ac2-term"
        onClick={() => onPick(match.entry.term)}
      >
        {value.slice(match.start, match.end)}
      </button>,
    );
    cursor = match.end;
  });
  if (cursor < value.length) nodes.push(value.slice(cursor));
  return <>{nodes}</>;
}
