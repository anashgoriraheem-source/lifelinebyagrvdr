import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronDown,
  GraduationCap,
  HeartPulse,
  House,
  Pencil,
  ShieldAlert,
  Sparkles,
  UserRound,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { useApp } from "@/hooks/useApp";
import { useI18n } from "@/i18n";

/** Gold/black educational navigation from the supplied design reference. */
export function LearnChrome() {
  const { locale } = useI18n();
  const contacts = useApp((s) => s.contacts);
  const alarm = useApp((s) => s.alarm.phase);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const showAssistantBar = pathname.startsWith("/assistant") || pathname.startsWith("/guide");
  const status =
    alarm !== "idle"
      ? "An emergency session is active"
      : contacts.length > 0
        ? "You’re safe. Stay aware!"
        : "Add a trusted contact to be ready";

  return (
    <>
      <header className="ll-header">
        <div className="ll-shell ll-header-inner">
          <Link to="/learn" className="ll-brand" aria-label="Lifeline learning home">
            <BrandMark />
            <span className="ll-brand-text">
              <span className="ll-brand-name">Lifeline</span>
              <span className="ll-brand-tag">Learn · Prepare · Excel</span>
            </span>
          </Link>
          <div className="ll-header-actions">
            <Link to="/emergency" className="ll-mode-switch" aria-label="Switch to emergency mode">
              <ShieldAlert aria-hidden="true" className="size-4" />
              Emergency
            </Link>
            <Link to="/account" className="ll-avatar" aria-label="Account and profile">
              <UserRound aria-hidden="true" className="size-5" />
            </Link>
          </div>
        </div>
        {showAssistantBar && (
          <div className="ll-shell">
            <Link to="/assistant" className="ll-assistant-bar">
              <HeartPulse aria-hidden="true" className="size-5" />
              <span>
                Lifeline <strong>Assistant</strong>
              </span>
              <span className="ll-bar-status">{status}</span>
              <ChevronDown aria-hidden="true" className="ms-auto size-4" />
            </Link>
          </div>
        )}
      </header>

      <nav className="ll-tabbar" aria-label="Learning navigation">
        <Link to="/learn" className="ll-tab">
          <House aria-hidden="true" />
          Home
        </Link>
        <Link to="/assistant" className="ll-tab">
          <Sparkles aria-hidden="true" />
          Assistant
        </Link>
        <Link to="/academy" search={{ view: "home" }} className="ll-tab">
          <GraduationCap aria-hidden="true" />
          Academy
        </Link>
        <Link to="/guide" className="ll-tab">
          <BookOpen aria-hidden="true" />
          Field Guide
        </Link>
        <Link to="/practice" className="ll-tab">
          <Pencil aria-hidden="true" />
          Practice
        </Link>
        <Link to="/account" className="ll-tab">
          <UserRound aria-hidden="true" />
          Account
        </Link>
      </nav>
      <span className="sr-only" lang={locale === "hi" ? "hi-IN" : "en-IN"}>
        Lifeline learning mode
      </span>
    </>
  );
}
