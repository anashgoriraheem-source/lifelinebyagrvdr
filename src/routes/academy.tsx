import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, BookOpenCheck, GraduationCap, House, Info, Layers } from "lucide-react";import { useApp } from "@/hooks/useApp";
import { useI18n } from "@/i18n";
import {
  ACADEMY_LESSONS,
  ACADEMY_LESSON_COUNT,
  ACADEMY_MODULE_COUNT,
  ACADEMY_LEVEL_COUNT,
  academyLessonById,
  academyModuleById,
  levelForLesson,
} from "@/data/academy";
import {
  applyBookmark,
  applyQuiz,
  applyView,
  overallAcademyProgress,
  readLocalAcademyProgress,
  searchAcademy,
  writeLocalAcademyProgress,
  type AcademyProgressMap,
} from "@/lib/academy";
import {
  listAcademyProgress,
  recordAcademyView,
  resetAcademyProgress,
  saveAcademyQuiz,
  setAcademyBookmark,
} from "@/lib/academy.functions";
import { AcademyHome } from "@/components/academy/AcademyHome";
import { AcademyCurriculum } from "@/components/academy/AcademyCurriculum";
import { AcademyLessonView } from "@/components/academy/AcademyLessonView";
import { AcademyProgressView } from "@/components/academy/AcademyProgressView";
import { AcademySearchResults } from "@/components/academy/AcademySearchResults";
import type { QuizResult } from "@/components/academy/AcademyQuiz";
import { pick, uiText, type Lang } from "@/components/academy/shared";

type AcademyView = "home" | "curriculum" | "progress" | "search";

interface AcademySearch {
  level?: number;
  lesson?: string;
  view?: AcademyView;
  q?: string;
}

const VIEWS: AcademyView[] = ["home", "curriculum", "progress", "search"];

export const Route = createFileRoute("/academy")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): AcademySearch => {
    const level = Number(search.level);
    const lesson = typeof search.lesson === "string" && academyLessonById(search.lesson) ? search.lesson : undefined;
    const view = typeof search.view === "string" && VIEWS.includes(search.view as AcademyView)
      ? (search.view as AcademyView)
      : undefined;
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
      { title: "Medical Literacy Academy — Lifeline" },
      {
        name: "description",
        content:
          "Six levels and twenty-six modules of plain-language medical literacy in English and Hindi, with sources, quizzes and honest review status. Education only — emergencies go to emergency mode.",
      },
      { property: "og:title", content: "Medical Literacy Academy — Lifeline" },
      {
        property: "og:description",
        content:
          "Learn how the body works, what common conditions do and what to do in an emergency. English and Hindi, from public health sources.",
      },
    ],
  }),
  component: AcademyPage,
});

function AcademyPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/academy" });
  const userId = useApp((state) => state.userId);
  const { locale, setLanguage } = useI18n();
  const lang: Lang = locale === "hi" ? "hi" : "en";
  const langRef = useRef<Lang>(lang);
  langRef.current = lang;

  const loadProgress = useServerFn(listAcademyProgress);
  const recordView = useServerFn(recordAcademyView);
  const saveQuiz = useServerFn(saveAcademyQuiz);
  const saveBookmark = useServerFn(setAcademyBookmark);
  const resetProgress = useServerFn(resetAcademyProgress);

  const [progress, setProgress] = useState<AcademyProgressMap>(() => readLocalAcademyProgress());
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    if (!userId) {
      setProgress(readLocalAcademyProgress());
      setStatus("ready");
      setNotice("");
      return;
    }
    setStatus("loading");
    loadProgress()
      .then((rows) => {
        if (!active) return;
        setProgress(rows);
        writeLocalAcademyProgress(rows);
        setStatus("ready");
        setNotice("");
      })
      .catch(() => {
        if (!active) return;
        setProgress(readLocalAcademyProgress());
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [userId, loadProgress]);

  const lesson = academyLessonById(search.lesson);
  const view: AcademyView = lesson ? "home" : (search.view ?? (search.q ? "search" : "home"));
  const lessonIndex = lesson ? ACADEMY_LESSONS.findIndex((row) => row.id === lesson.id) : -1;
  const previous = lessonIndex > 0 ? ACADEMY_LESSONS[lessonIndex - 1] : undefined;
  const next = lessonIndex >= 0 && lessonIndex < ACADEMY_LESSONS.length - 1 ? ACADEMY_LESSONS[lessonIndex + 1] : undefined;
  const level = lesson ? levelForLesson(lesson.id) : undefined;
  const module = lesson ? academyModuleById(lesson.moduleId) : undefined;
  const result = useMemo(
    () => (view === "search" && search.q ? searchAcademy(search.q) : null),
    [view, search.q],
  );
  const overall = overallAcademyProgress(progress);

  const applyLocal = useCallback((update: (current: AcademyProgressMap) => AcademyProgressMap) => {
    setProgress((current) => {
      const nextProgress = update(current);
      writeLocalAcademyProgress(nextProgress);
      return nextProgress;
    });
  }, []);

  // A lesson visit is recorded once per open. It is device-local data only:
  // which lesson was opened and when, never what was read or answered.
  useEffect(() => {
    if (!lesson) return;
    applyLocal((current) => applyView(current, lesson.id));
    if (userId) {
      recordView({ data: { lessonId: lesson.id } }).catch(() => {
        setNotice(uiText(langRef.current, "saveFailed"));
      });
    }
  }, [lesson, userId, applyLocal, recordView]);

  const mergeRecord = useCallback((record: AcademyProgressMap[string]) => {
    applyLocal((current) => ({ ...current, [record.lessonId]: record }));
  }, [applyLocal]);

  const handleSearch = useCallback(
    (query: string) => {
      navigate({ search: { view: "search", q: query } });
    },
    [navigate],
  );

  const handleBookmark = useCallback(
    (bookmarked: boolean) => {
      if (!lesson) return;
      applyLocal((current) => applyBookmark(current, lesson.id, bookmarked));
      if (userId) {
        saveBookmark({ data: { lessonId: lesson.id, bookmarked } })
          .then(mergeRecord)
          .catch(() => setNotice(uiText(langRef.current, "saveFailed")));
      }
    },
    [lesson, userId, applyLocal, saveBookmark, mergeRecord],
  );

  const handleQuiz = useCallback(
    (quizResult: QuizResult) => {
      if (!lesson) return;
      applyLocal((current) =>
        applyQuiz(current, lesson, quizResult.correct, quizResult.total, quizResult.lastQuestionIndex),
      );
      if (userId) {
        saveQuiz({
          data: {
            lessonId: lesson.id,
            answers: quizResult.answers,
            lastQuestionIndex: quizResult.lastQuestionIndex,
          },
        })
          .then(mergeRecord)
          .catch(() => setNotice(uiText(langRef.current, "saveFailed")));
      }
    },
    [lesson, userId, applyLocal, saveQuiz, mergeRecord],
  );

  const handleReset = useCallback(async () => {
    if (userId) {
      try {
        await resetProgress();
      } catch {
        setNotice(uiText(langRef.current, "resetFailed"));
        return false;
      }
    }
    const cleared: AcademyProgressMap = {};
    setProgress(cleared);
    writeLocalAcademyProgress(cleared);
    return true;
  }, [userId, resetProgress]);

  return (
    <main id="main-content" tabIndex={-1} className="ll-learn ac-page">
      <div className="ll-shell">
        <div className="ac-topbar">
          <nav className="ac-topnav" aria-label={uiText(lang, "academy")}>
            <Link to="/learn" className="ac-back-link">
              <ArrowLeft aria-hidden="true" className="size-4" /> Lifeline
            </Link>
            <Link
              to="/academy"
              search={{ view: "home" }}
              className="ac-topnav-link"
              data-active={view === "home" ? "true" : undefined}
            >
              <House aria-hidden="true" className="size-4" /> {uiText(lang, "home")}
            </Link>
            <Link
              to="/academy"
              search={{ view: "curriculum" }}
              className="ac-topnav-link"
              data-active={view === "curriculum" ? "true" : undefined}
            >
              <Layers aria-hidden="true" className="size-4" /> {uiText(lang, "curriculum")}
            </Link>
            <Link
              to="/academy"
              search={{ view: "progress" }}
              className="ac-topnav-link"
              data-active={view === "progress" ? "true" : undefined}
            >
              <BookOpenCheck aria-hidden="true" className="size-4" /> {uiText(lang, "progress")}
            </Link>
          </nav>
          <div className="ac-lang" role="group" aria-label={uiText(lang, "language")}>
            <GraduationCap aria-hidden="true" className="size-4" />
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLanguage("en")}>
              English
            </button>
            <button type="button" aria-pressed={lang === "hi"} onClick={() => setLanguage("hi")}>
              हिन्दी
            </button>
          </div>
        </div>

        <p className="ac-size-line">
          {ACADEMY_LEVEL_COUNT} {uiText(lang, "levels")} · {ACADEMY_MODULE_COUNT}{" "}
          {uiText(lang, "modules")} · {ACADEMY_LESSON_COUNT} {uiText(lang, "lessons")} ·{" "}
          {overall.completed}/{overall.lessons} {uiText(lang, "completed").toLowerCase()}
        </p>

        {notice && (
          <p className="ac-banner" role="status">
            <Info aria-hidden="true" className="size-4" /> {notice}
          </p>
        )}
        {status === "error" && (
          <p className="ac-banner" role="status">
            <Info aria-hidden="true" className="size-4" /> {uiText(lang, "progressLoadFailed")}
          </p>
        )}
        {status === "loading" && (
          <p className="ac-loading" role="status">
            {uiText(lang, "loading")}
          </p>
        )}

        {lesson ? (
          <AcademyLessonView
            lang={lang}
            lesson={lesson}
            record={progress[lesson.id]}
            previous={previous}
            next={next}
            levelTitle={level ? pick(lang, level.title) : module ? pick(lang, module.title) : ""}
            onBookmark={handleBookmark}
            onQuizComplete={handleQuiz}
          />
        ) : search.lesson ? (
          <div className="ac-empty-block">
            <h1 className="ac-page-title">{uiText(lang, "lessonNotFound")}</h1>
            <Link to="/academy" search={{ view: "curriculum" }} className="ll-viewall">
              {uiText(lang, "backToCurriculum")}
            </Link>
          </div>
        ) : view === "curriculum" ? (
          <AcademyCurriculum lang={lang} progress={progress} activeLevel={search.level} />
        ) : view === "progress" ? (
          <AcademyProgressView
            lang={lang}
            progress={progress}
            signedIn={Boolean(userId)}
            onReset={handleReset}
          />
        ) : view === "search" && result ? (
          <AcademySearchResults lang={lang} result={result} onSearch={handleSearch} />
        ) : (
          <AcademyHome lang={lang} progress={progress} signedIn={Boolean(userId)} onSearch={handleSearch} />
        )}
      </div>
    </main>
  );
}