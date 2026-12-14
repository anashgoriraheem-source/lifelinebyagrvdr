import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Award,
  BookOpenCheck,
  CalendarCheck,
  ChevronLeft,
  GitBranch,
  GraduationCap,
  HeartPulse,
  House,
  Info,
  Languages,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/hooks/useApp";
import { useI18n } from "@/i18n";
import { ACADEMY_LESSONS, academyLessonById, academySourceById } from "@/data/academy";
import {
  ACADEMY2_INVENTORY,
  nextLessonAfter,
  pathLessonFor,
  unitForLesson,
  worldForLesson,
} from "@/data/academy/v2";
import { searchAcademy } from "@/lib/academy";
import {
  currentTimeZone,
  type NotificationPreferences,
} from "@/lib/academy2";
import {
  deliverNotification,
  dueNotification,
  notificationPermission,
  type DeliveryResult,
} from "@/lib/academyNotifications";
import { Dashboard } from "@/components/academy/v2/Dashboard";
import { LearningPath } from "@/components/academy/v2/LearningPath";
import { LessonView } from "@/components/academy/v2/LessonView";
import { RevisionView } from "@/components/academy/v2/RevisionView";
import { GlossaryView } from "@/components/academy/v2/GlossaryView";
import { AnatomyView } from "@/components/academy/v2/AnatomyView";
import { AchievementsView } from "@/components/academy/v2/AchievementsView";
import { ExamView } from "@/components/academy/v2/ExamView";
import { CertificateView } from "@/components/academy/v2/CertificateView";
import { RemindersView } from "@/components/academy/v2/RemindersView";
import { AcademySearchResults } from "@/components/academy/AcademySearchResults";
import { useAcademy2 } from "@/components/academy/v2/useAcademy2";
import { label, tx, type Lang } from "@/components/academy/v2/ui";

type ViewName =
  | "dashboard"
  | "path"
  | "revision"
  | "glossary"
  | "anatomy"
  | "achievements"
  | "exam"
  | "certificate"
  | "reminders"
  | "search";

const VIEWS: ViewName[] = [
  "dashboard",
  "path",
  "revision",
  "glossary",
  "anatomy",
  "achievements",
  "exam",
  "certificate",
  "reminders",
  "search",
];

interface AcademySearch {
  level?: number;
  lesson?: string;
  /** Includes the original academy's view names so old links still type-check. */
  view?: ViewName | "curriculum" | "home" | "progress";
  q?: string;
}

function normaliseView(value: unknown): ViewName | undefined {
  if (typeof value !== "string") return undefined;
  // Old academy links keep working: curriculum -> path, progress/home -> dashboard.
  if (value === "curriculum") return "path";
  if (value === "home" || value === "progress") return "dashboard";
  return VIEWS.includes(value as ViewName) ? (value as ViewName) : undefined;
}

export const Route = createFileRoute("/academy")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): AcademySearch => {
    const level = Number(search.level);
    const lesson = typeof search.lesson === "string" && academyLessonById(search.lesson) ? search.lesson : undefined;
    const view = normaliseView(search.view);
    const q = typeof search.q === "string" ? search.q.trim().slice(0, 120) : undefined;
    return {
      level: Number.isInteger(level) && level >= 1 && level <= 6 ? level : undefined,
      lesson,
      view,
      q: q ? q : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Lifeline Academy 2.0 — Medical Literacy" },
      {
        name: "description",
        content:
          "Twelve worlds of civilian medical literacy in English and Hindi: the body, science, emergency recognition, first aid, medicines, public health and evidence. Education only.",
      },
      { property: "og:title", content: "Lifeline Academy 2.0 — Medical Literacy" },
      {
        property: "og:description",
        content:
          "A learning path, assessments, revision and a bilingual medical dictionary. Lifeline Academy is education, never a medical qualification.",
      },
    ],
  }),
  component: AcademyPage,
});

function AcademyPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/academy" });
  const userId = useApp((state) => state.userId);
  const userEmail = useApp((state) => state.userEmail);
  const { locale, setLanguage } = useI18n();
  const lang: Lang = locale === "hi" ? "hi" : "en";

  const academy = useAcademy2(userId, label(lang, "saveFailed"));
  const lesson = academyLessonById(search.lesson);
  const view: ViewName = lesson
    ? "dashboard"
    : (normaliseView(search.view) ?? (search.q ? "search" : "dashboard"));

  const go = useCallback(
    (next: ViewName) => {
      navigate({ search: { view: next } });
    },
    [navigate],
  );

  const openLesson = useCallback(
    (lessonId: string) => {
      navigate({ search: { lesson: lessonId } });
    },
    [navigate],
  );

  const searchResult = useMemo(
    () => (view === "search" && search.q ? searchAcademy(search.q) : null),
    [view, search.q],
  );

  // Reminders fire only while this tab is open and only with permission. The
  // service worker delivers when it is registered; nothing here pretends a
  // closed app can be reached.
  const profileRef = useRef(academy.profile);
  profileRef.current = academy.profile;
  const markSentRef = useRef(academy.markSent);
  markSentRef.current = academy.markSent;

  useEffect(() => {
    let active = true;
    const deliverDue = async () => {
      const notification = dueNotification(profileRef.current, new Date(), notificationPermission());
      if (!notification) return;
      const result = await deliverNotification(notification);
      if (result === "service-worker" || result === "notification") markSentRef.current(notification);
    };
    void deliverDue();
    const timer = window.setInterval(() => {
      if (active && document.visibilityState === "visible") void deliverDue();
    }, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [profileRef, markSentRef]);

  useEffect(() => {
    if (!academy.notice) return;
    const timer = window.setTimeout(academy.clearNotice, 8_000);
    return () => window.clearTimeout(timer);
  }, [academy.notice, academy.clearNotice]);

  const learnerName = userEmail ? userEmail.split("@")[0] : "";

  const testReminder = useCallback(
    async (prefs: NotificationPreferences): Promise<DeliveryResult> => {
      const title = prefs.language === "hi" ? "लाइफलाइन अकादमी अनुस्मारक" : "Lifeline Academy reminder";
      const body =
        prefs.language === "hi"
          ? "यह एक परीक्षण अनुस्मारक है। आपका अगला पाठ तैयार है।"
          : "This is a test reminder. Your next lesson is ready.";
      return deliverNotification({
        key: `test:${Date.now()}`,
        kind: "daily",
        title,
        body,
        tag: "academy-test",
        date: new Date().toISOString().slice(0, 10),
      });
    },
    [],
  );

  const navItems: Array<{ view: ViewName; icon: typeof House }> = [
    { view: "dashboard", icon: House },
    { view: "path", icon: GitBranch },
    { view: "revision", icon: RotateCcw },
    { view: "glossary", icon: Search },
    { view: "anatomy", icon: HeartPulse },
    { view: "achievements", icon: Award },
    { view: "exam", icon: GraduationCap },
    { view: "reminders", icon: CalendarCheck },
  ];

  const navLabel: Record<ViewName, string> = {
    dashboard: label(lang, "dashboard"),
    path: label(lang, "learningPath"),
    revision: label(lang, "revision"),
    glossary: label(lang, "glossary"),
    anatomy: label(lang, "anatomy"),
    achievements: label(lang, "achievements"),
    exam: label(lang, "finalExam"),
    certificate: label(lang, "certificate"),
    reminders: label(lang, "reminders"),
    search: label(lang, "glossary"),
  };

  const handleReset = useCallback(async () => {
    if (!window.confirm(label(lang, "resetConfirm"))) return;
    const ok = await academy.reset();
    if (ok) {
      navigate({ search: { view: "dashboard" } });
    }
  }, [academy, lang, navigate]);

  const world = lesson ? worldForLesson(lesson.id) : undefined;
  const unit = lesson ? unitForLesson(lesson.id) : undefined;
  const next = lesson ? nextLessonAfter(lesson.id) : undefined;
  const pathLesson = lesson ? pathLessonFor(lesson.id) : undefined;

  return (
    <main id="main-content" tabIndex={-1} className="ll-learn ac2-page">
      <div className="ll-shell">
        <div className="ac2-topbar">
          <Link to="/learn" className="ac2-back-link">
            <ArrowLeft aria-hidden="true" className="size-4" /> Lifeline
          </Link>
          <nav className="ac2-topnav" aria-label={label(lang, "academy")}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.view}
                  type="button"
                  className="ac2-topnav-link"
                  data-active={view === item.view || (item.view === "path" && Boolean(lesson)) ? "true" : undefined}
                  aria-current={view === item.view ? "page" : undefined}
                  onClick={() => go(item.view)}
                >
                  <Icon aria-hidden="true" className="size-4" /> {navLabel[item.view]}
                </button>
              );
            })}
          </nav>
          <div className="ac2-lang" role="group" aria-label={lang === "hi" ? "भाषा" : "Language"}>
            <Languages aria-hidden="true" className="size-4" />
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLanguage("en")}>
              English
            </button>
            <button type="button" aria-pressed={lang === "hi"} onClick={() => setLanguage("hi")}>
              हिन्दी
            </button>
          </div>
        </div>

        <p className="ac2-size-line">
          {ACADEMY2_INVENTORY.worlds} {label(lang, "worlds")} · {ACADEMY2_INVENTORY.publishedUnits}{" "}
          {label(lang, "units")} · {ACADEMY2_INVENTORY.lessons} {label(lang, "lessons")} ·{" "}
          {ACADEMY2_INVENTORY.assessmentFormats} {lang === "hi" ? "प्रश्न प्रकार" : "question formats"} ·{" "}
          {ACADEMY2_INVENTORY.contentVersion}
        </p>

        {academy.status === "loading" && (
          <p className="ac2-loading" role="status">
            {label(lang, "loading")}
          </p>
        )}
        {academy.notice && (
          <p className="ac2-banner" role="status">
            <Info aria-hidden="true" className="size-4" /> {academy.notice}
          </p>
        )}
        {academy.status === "error" && (
          <p className="ac2-banner" role="status">
            <Info aria-hidden="true" className="size-4" /> {label(lang, "loadFailed")}
          </p>
        )}

        {lesson ? (
          <div className="ac2-lesson-shell">
            <button type="button" className="ac2-link ac2-lesson-back" onClick={() => go("path")}>
              <ChevronLeft aria-hidden="true" className="size-4" /> {label(lang, "backToPath")}
            </button>
            <LessonView
              lang={lang}
              lesson={lesson}
              profile={academy.profile}
              worldTitle={world ? tx(lang, world.title) : ""}
              unitTitle={unit ? tx(lang, unit.title) : ""}
              nextLessonId={next?.lesson.id}
              onFinish={(answers) => academy.complete(lesson, answers)}
              onBookmark={(bookmarked) => academy.bookmark(lesson.id, bookmarked)}
              onOpenLesson={openLesson}
              onBack={() => go("path")}
            />
            {pathLesson && (
              <p className="ac2-hint">
                {label(lang, "partOf")}: {tx(lang, pathLesson.unit.title)} ·{" "}
                {lesson.sourceIds.map((id) => academySourceById(id)?.publisher).filter(Boolean).join(", ")}
              </p>
            )}
          </div>
        ) : view === "path" ? (
          <LearningPath lang={lang} profile={academy.profile} onOpenLesson={openLesson} />
        ) : view === "revision" ? (
          <RevisionView
            lang={lang}
            items={academy.revision}
            onReview={academy.review}
            onBack={() => go("dashboard")}
            onOpenLesson={openLesson}
          />
        ) : view === "glossary" ? (
          <GlossaryView lang={lang} initialQuery={search.q ?? ""} />
        ) : view === "anatomy" ? (
          <AnatomyView lang={lang} onOpenLesson={openLesson} />
        ) : view === "achievements" ? (
          <AchievementsView lang={lang} profile={academy.profile} dashboard={academy.dashboard} />
        ) : view === "exam" ? (
          <ExamView
            lang={lang}
            profile={academy.profile}
            dashboard={academy.dashboard}
            onFinish={academy.finishExam}
            onCertificate={() => go("certificate")}
            onBack={() => go("dashboard")}
          />
        ) : view === "certificate" ? (
          <CertificateView lang={lang} profile={academy.profile} learnerName={learnerName} onBack={() => go("exam")} />
        ) : view === "reminders" ? (
          <RemindersView
            lang={lang}
            prefs={academy.profile.notifications}
            onSave={academy.notifications}
            onTest={testReminder}
          />
        ) : view === "search" && searchResult ? (
          <div>
            <header className="ac2-page-head">
              <h1>{lang === "hi" ? "पाठ खोजें" : "Find a lesson"}</h1>
              <p className="ac2-hint">
                {label(lang, "glossary")}:{" "}
                <button
                  type="button"
                  className="ac2-link"
                  onClick={() => navigate({ search: { view: "glossary", q: search.q } })}
                >
                  {search.q}
                </button>
              </p>
            </header>
            <AcademySearchResults
              lang={lang}
              result={searchResult}
              onSearch={(query) => navigate({ search: { view: "search", q: query } })}
            />
            <p className="ac2-hint">
              {ACADEMY_LESSONS.length} {label(lang, "lessons")}
            </p>
          </div>
        ) : (
          <Dashboard
            lang={lang}
            dashboard={academy.dashboard}
            profile={academy.profile}
            onOpenLesson={openLesson}
            onNavigate={(target) => go(target)}
            onClaimMission={academy.claimMission}
            onClaimWeekly={academy.claimWeekly}
            onGoal={academy.goal}
            onFreeze={academy.freeze}
          />
        )}

        <footer className="ac2-footer">
          <p className="ac2-hint">
            <Sparkles aria-hidden="true" className="size-3.5" /> {label(lang, "educationalOnly")} ·{" "}
            {label(lang, "reviewStatus")} · {userId ? label(lang, "signedInNote") : label(lang, "signedOutNote")}
          </p>
          <div className="ac2-footer-actions">
            <Link to="/emergency" className="ac2-btn ac2-btn-danger">
              {label(lang, "emergencyNow")}
            </Link>
            <a href="/guide" className="ac2-btn">
              {label(lang, "firstAid")}
            </a>
            <a href="tel:112" className="ac2-btn ac2-btn-danger">
              {label(lang, "call112")}
            </a>
            <button type="button" className="ac2-btn" onClick={handleReset}>
              <RotateCcw aria-hidden="true" className="size-4" /> {label(lang, "resetProgress")}
            </button>
            <span className="ac2-hint">
              {lang === "hi" ? "समय क्षेत्र" : "Time zone"}: {currentTimeZone()}
            </span>
            <span className="ac2-hint">
              <BookOpenCheck aria-hidden="true" className="size-3.5" /> {academy.dashboard.overall.completed}/
              {academy.dashboard.overall.lessons} {label(lang, "lessons")}
            </span>
          </div>
        </footer>
      </div>
    </main>
  );
}
