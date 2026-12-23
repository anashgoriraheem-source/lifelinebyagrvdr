import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Award,
  Bell,
  BookMarked,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  BellRing,
  Flame,
  FlaskConical,
  Gem,
  GitBranch,
  HeartHandshake,
  Plus,
  Settings,
  GraduationCap,
  HeartPulse,
  House,
  Languages,
  Menu,
  MoreHorizontal,
  RotateCcw,
  ShieldAlert,
  Siren,
  Sparkles,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";
import { label, type Lang } from "./ui";
import type { A2Key } from "./copy";

/**
 * The persistent academy shell: brand, learner stats, notifications, profile,
 * desktop sidebar with the academy quote, a phone bottom bar with a "More"
 * sheet, and the tagline ribbon.
 *
 * It is only mounted inside the learning route. Emergency mode has its own
 * chrome and never renders this component.
 */

export type AcademyView =
  | "dashboard"
  | "emergency"
  | "path"
  | "revision"
  | "glossary"
  | "anatomy"
  | "library"
  | "lab"
  | "cases"
  | "achievements"
  | "exam"
  | "certificate"
  | "reminders"
  | "search"
  | "tutor";

interface NavItem {
  view: AcademyView;
  key: A2Key;
  icon: typeof House;
}

const NAV: NavItem[] = [
  { view: "dashboard", key: "dashboard", icon: House },
  { view: "emergency", key: "emergencyNow", icon: Siren },
  { view: "path", key: "learningPath", icon: GitBranch },
  { view: "revision", key: "revision", icon: RotateCcw },
  { view: "achievements", key: "achievements", icon: Award },
  { view: "glossary", key: "glossary", icon: BookMarked },
  { view: "anatomy", key: "anatomy", icon: HeartPulse },
  { view: "library", key: "library", icon: BookOpen },
  { view: "lab", key: "medicalLab", icon: FlaskConical },
  { view: "cases", key: "caseLab", icon: ClipboardList },
  { view: "exam", key: "finalExam", icon: GraduationCap },
  { view: "reminders", key: "reminders", icon: CalendarCheck },
];

const MOBILE_PRIMARY: AcademyView[] = ["dashboard", "path", "revision", "achievements"];

interface Props {
  lang: Lang;
  view: AcademyView;
  lessonOpen: boolean;
  learnerName: string;
  level: number;
  xp: number;
  streak: number;
  revisionDue: number;
  onNavigate: (view: AcademyView) => void;
  onLanguage: (lang: "en" | "hi") => void;
  children: ReactNode;
}

export function AcademyShell({
  lang,
  view,
  lessonOpen,
  learnerName,
  level,
  xp,
  streak,
  revisionDue,
  onNavigate,
  onLanguage,
  children,
}: Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const gemsDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("la-sheet-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("la-sheet-open");
    };
  }, [moreOpen]);

  const go = (next: AcademyView) => {
    setMoreOpen(false);
    onNavigate(next);
  };

  const initials = (learnerName || label(lang, "learnerFallback")).slice(0, 2).toUpperCase();
  const moreItems = NAV.filter((item) => !MOBILE_PRIMARY.includes(item.view) && item.view !== "dashboard");

  return (
    <div className="la-shell">
      <header className="la-topbar">
        <button type="button" className="la-brand" onClick={() => go("dashboard")} aria-label={label(lang, "academy")}>
          <span className="la-brand-mark" aria-hidden="true">
            <img src="/brand/lifeline-mark.png" alt="" width={34} height={34} />
          </span>
          <span className="la-brand-text">
            <span className="la-brand-eyebrow">LIFELINE</span>
            <strong>Academy</strong>
          </span>
        </button>

        <div className="la-hud" aria-label={label(lang, "levelOverview")}>
          <span className="la-hud-pill" data-kind="level">
            <GraduationCap aria-hidden="true" className="size-3.5" />
            <span className="la-hud-label">{label(lang, "level")}</span>
            <strong>{level}</strong>
          </span>
          <span className="la-hud-pill" data-kind="xp">
            <Sparkles aria-hidden="true" className="size-3.5" />
            <strong>{xp.toLocaleString(lang === "hi" ? "hi-IN" : "en-IN")}</strong>
            <span className="la-hud-label">XP</span>
          </span>
          <span className="la-hud-pill" data-kind="gems">
            <Gem aria-hidden="true" className="size-3.5" />
            <strong>{Math.floor(xp / 10).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN")}</strong>
            <span className="la-hud-label">{label(lang, "gems")}</span>
            <button
              type="button"
              className="la-gems-plus"
              aria-label={label(lang, "gemsExplain")}
              onClick={() => gemsDialogRef.current?.showModal()}
            >
              <Plus aria-hidden="true" className="size-3.5" />
            </button>
          </span>
          <span className="la-hud-pill" data-kind="streak">
            <Flame aria-hidden="true" className="size-3.5" />
            <strong>{streak}</strong>
            <span className="la-hud-label">{label(lang, "streakHintShort")}</span>
          </span>
        </div>

        <dialog ref={gemsDialogRef} className="la-gems-dialog" aria-label={label(lang, "gems")}>
          <h2>{label(lang, "gems")}</h2>
          <p>{label(lang, "gemsExplain")}</p>
          <button type="button" className="ac2-btn" onClick={() => gemsDialogRef.current?.close()}>
            {label(lang, "close")}
          </button>
        </dialog>

        <div className="la-top-actions">
          <div className="la-lang" role="group" aria-label={lang === "hi" ? "भाषा" : "Language"}>
            <Languages aria-hidden="true" className="size-3.5" />
            <button type="button" aria-pressed={lang === "en"} onClick={() => onLanguage("en")}>
              EN
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" aria-pressed={lang === "hi"} onClick={() => onLanguage("hi")}>
              हि
            </button>
          </div>
          <Link
            to="/emergency"
            className="la-top-emergency"
            aria-label={lang === "hi" ? "आपातकालीन मोड खोलें" : "Open Emergency Mode"}
          >
            <ShieldAlert aria-hidden="true" className="size-4" />
            <span>SOS</span>
          </Link>
          <button
            type="button"
            className="la-icon-btn la-bell"
            aria-label={`${label(lang, "notificationsLabel")}${revisionDue > 0 ? ` (${revisionDue})` : ""}`}
            onClick={() => go("reminders")}
          >
            <Bell aria-hidden="true" className="size-4" />
            {revisionDue > 0 && (
              <span className="la-bell-badge" aria-hidden="true">
                {revisionDue > 99 ? "99+" : revisionDue}
              </span>
            )}
          </button>
          <span className="la-profile" title={learnerName || label(lang, "guestLearner")}>
            <span className="la-avatar" aria-hidden="true">
              {initials || <UserRound className="size-4" />}
            </span>
            <span className="la-profile-name">{learnerName || label(lang, "guestLearner")}</span>
          </span>
        </div>
      </header>

      <div className="la-body">
        <aside className="la-sidebar" aria-label={label(lang, "menuLabel")}>
          <nav className="la-nav">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = view === item.view || (item.view === "path" && lessonOpen);
              return (
                <button
                  key={item.view}
                  type="button"
                  className="la-nav-link"
                  data-active={active || undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={() => go(item.view)}
                >
                  <Icon aria-hidden="true" className="size-4" />
                  <span>{label(lang, item.key)}</span>
                  {item.view === "revision" && revisionDue > 0 && (
                    <span className="la-nav-count">{revisionDue}</span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              className="la-nav-link la-nav-ai"
              data-active={view === "tutor" || undefined}
              aria-current={view === "tutor" ? "page" : undefined}
              onClick={() => go("tutor")}
            >
              <Stethoscope aria-hidden="true" className="size-4" />
              <span>{label(lang, "academyTutor")}</span>
            </button>
          </nav>

          <div className="la-sidebar-quote">
            <span className="la-quote-mark" aria-hidden="true">
              “
            </span>
            <p>{label(lang, "academyQuote")}</p>
            <span className="la-quote-rule" aria-hidden="true" />
          </div>

          <div className="la-sidebar-foot">
            <div className="la-sidebar-note">
              <ShieldAlert aria-hidden="true" className="size-4" />
              <p>{lang === "hi" ? "शैक्षिक अकादमी। आपातकाल में मदद के लिए 112।" : "An educational academy. In an emergency, call 112."}</p>
            </div>
            <Link to="/emergency" className="la-emergency-link">
              {label(lang, "emergencyNow")}
            </Link>
            <nav className="la-side-links" aria-label={label(lang, "menuLabel")}>
              <Link to="/account" className="la-side-link">
                <UserRound aria-hidden="true" className="size-4" />
                <span>{lang === "hi" ? "प्रोफ़ाइल" : "Profile"}</span>
              </Link>
              <Link to="/saath" className="la-side-link">
                <HeartHandshake aria-hidden="true" className="size-4" />
                <span>{lang === "hi" ? "साथ हेल्पलाइन" : "Saath helplines"}</span>
              </Link>
              <Link to="/alerts" className="la-side-link">
                <BellRing aria-hidden="true" className="size-4" />
                <span>{lang === "hi" ? "अलर्ट सेटिंग्स" : "Alert settings"}</span>
              </Link>
              <Link to="/settings" className="la-side-link">
                <Settings aria-hidden="true" className="size-4" />
                <span>{lang === "hi" ? "सेटिंग्स" : "Settings"}</span>
              </Link>
              <Link to="/translate" className="la-side-link">
                <Languages aria-hidden="true" className="size-4" />
                <span>{lang === "hi" ? "अनुवाद" : "Translate"}</span>
              </Link>
            </nav>
            <Link to="/learn" className="la-back-lifeline">
              {lang === "hi" ? "लाइफलाइन पर लौटें" : "Back to Lifeline"}
            </Link>
          </div>
        </aside>

        <div className="la-content">{children}</div>
      </div>

      <nav className="la-mobile-nav" aria-label={label(lang, "menuLabel")}>
        {MOBILE_PRIMARY.map((viewName) => {
          const item = NAV.find((row) => row.view === viewName);
          if (!item) return null;
          const Icon = item.icon;
          const active = view === item.view || (item.view === "path" && lessonOpen);
          return (
            <button
              key={item.view}
              type="button"
              className="la-mobile-link"
              data-active={active || undefined}
              aria-current={active ? "page" : undefined}
              onClick={() => go(item.view)}
            >
              <Icon aria-hidden="true" className="size-5" />
              <span>{label(lang, item.key)}</span>
            </button>
          );
        })}
        <button
          type="button"
          className="la-mobile-link"
          data-active={moreItems.some((item) => item.view === view) || undefined}
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen(true)}
        >
          <MoreHorizontal aria-hidden="true" className="size-5" />
          <span>{label(lang, "moreLabel")}</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="la-sheet-layer">
          <button
            type="button"
            className="la-sheet-scrim"
            aria-label={label(lang, "closeMenu")}
            onClick={() => setMoreOpen(false)}
          />
          <div className="la-sheet" role="dialog" aria-modal="true" aria-label={label(lang, "menuLabel")}>
            <div className="la-sheet-head">
              <strong>{label(lang, "menuLabel")}</strong>
              <button
                type="button"
                className="la-icon-btn"
                aria-label={label(lang, "closeMenu")}
                onClick={() => setMoreOpen(false)}
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <p className="la-sheet-quote">“{label(lang, "academyQuote")}”</p>
            <div className="la-sheet-grid">
              {moreItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.view} type="button" className="la-sheet-link" onClick={() => go(item.view)}>
                    <Icon aria-hidden="true" className="size-5" />
                    <span>{label(lang, item.key)}</span>
                  </button>
                );
              })}
              <button type="button" className="la-sheet-link" onClick={() => go("tutor")}>
                <Stethoscope aria-hidden="true" className="size-5" />
                <span>{label(lang, "academyTutor")}</span>
              </button>
              <Link to="/emergency" className="la-sheet-link" data-tone="danger" onClick={() => setMoreOpen(false)}>
                <ShieldAlert aria-hidden="true" className="size-5" />
                <span>{label(lang, "emergencyNow")}</span>
              </Link>
              <Link to="/learn" className="la-sheet-link" onClick={() => setMoreOpen(false)}>
                <Menu aria-hidden="true" className="size-5" />
                <span>{lang === "hi" ? "लाइफलाइन पर लौटें" : "Back to Lifeline"}</span>
              </Link>
            </div>
            <div className="la-sheet-lang" role="group" aria-label={lang === "hi" ? "भाषा" : "Language"}>
              <button type="button" aria-pressed={lang === "en"} onClick={() => onLanguage("en")}>
                English
              </button>
              <button type="button" aria-pressed={lang === "hi"} onClick={() => onLanguage("hi")}>
                हिन्दी
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
