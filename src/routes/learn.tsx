import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Info,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useApp } from "@/hooks/useApp";
import { listPracticeProgress } from "@/lib/practice.functions";
import {
  overallProgress,
  readLocalProgress,
  type PracticeProgressMap,
} from "@/lib/practice";
import { PRACTICE_LEVELS } from "@/data/practice";

export const Route = createFileRoute("/learn")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Learning · Lifeline" },
      {
        name: "description",
        content:
          "Build medical literacy, first-aid knowledge and emergency preparedness with Lifeline's learning mode.",
      },
    ],
  }),
  component: LearnHome,
});

const RING = 2 * Math.PI * 44;

function LearnHome() {
  const userId = useApp((s) => s.userId);
  const [progress, setProgress] = useState<PracticeProgressMap>(() => readLocalProgress());
  const load = useServerFn(listPracticeProgress);

  useEffect(() => {
    setProgress(readLocalProgress());
    if (!userId) return;
    let active = true;
    load()
      .then((remote) => {
        if (active) setProgress(remote);
      })
      .catch(() => {
        /* keep the device record rather than showing zero */
      });
    return () => {
      active = false;
    };
  }, [userId, load]);

  const overall = useMemo(() => overallProgress(PRACTICE_LEVELS, progress), [progress]);
  const percent = overall.total ? Math.round((overall.completed / overall.total) * 100) : 0;

  return (
    <main id="main-content" tabIndex={-1} className="ll-learn">
      <div className="ll-shell">
        <section className="ll-hero" aria-labelledby="learn-hero-title">
          <div className="ll-hero-inner">
            <div>
              <span className="ll-eyebrow">
                <GraduationCap aria-hidden="true" className="size-3.5" />
                Your learning journey
              </span>
              <h1 id="learn-hero-title" className="ll-hero-title">
                Study Smarter,
                <span className="gold">Achieve More</span>
              </h1>
              <p className="ll-hero-copy">
                Personalised study tools, plain-language guidance and expert sources for health
                literacy and everyday safety.
              </p>
              <Link to="/academy" className="ll-cta">
                Start learning <ArrowRight aria-hidden="true" />
              </Link>
            </div>
            <div className="ll-hero-art" aria-hidden="true">
              <img src="/brand/learn-hero.png" alt="" />
            </div>
          </div>
        </section>

        <nav className="ll-tiles" aria-label="Learning tools">
          <Link to="/academy" className="ll-tile">
            <span className="ll-tile-icon">
              <GraduationCap aria-hidden="true" />
            </span>
            <span className="ll-tile-name">
              Academy <ArrowRight aria-hidden="true" />
            </span>
            <span className="ll-tile-sub">6 levels · English + हिन्दी</span>
          </Link>
          <Link to="/assistant" className="ll-tile">
            <span className="ll-tile-icon">
              <Sparkles aria-hidden="true" />
            </span>
            <span className="ll-tile-name">
              AI Assistant <ArrowRight aria-hidden="true" />
            </span>
            <span className="ll-tile-sub">Ask · Learn · Get help</span>
          </Link>
          <Link to="/guide" className="ll-tile">
            <span className="ll-tile-icon">
              <BookOpen aria-hidden="true" />
            </span>
            <span className="ll-tile-name">
              Field Guide <ArrowRight aria-hidden="true" />
            </span>
            <span className="ll-tile-sub">Concepts &amp; notes</span>
          </Link>
          <Link to="/practice" className="ll-tile">
            <span className="ll-tile-icon">
              <ClipboardCheck aria-hidden="true" />
            </span>
            <span className="ll-tile-name">
              Practice <ArrowRight aria-hidden="true" />
            </span>
            <span className="ll-tile-sub">Test &amp; improve</span>
          </Link>
        </nav>

        <section className="ll-section" aria-labelledby="progress-title">
          <div className="ll-section-head">
            <h2 id="progress-title" className="ll-section-title">
              <Trophy aria-hidden="true" /> Your progress
            </h2>
            <Link to="/practice" className="ll-viewall">
              View details <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
          <div className="ll-progress">
            <div className="ll-progress-ring">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle className="track" cx="50" cy="50" r="44" />
                <circle
                  className="value"
                  cx="50"
                  cy="50"
                  r="44"
                  strokeDasharray={RING}
                  strokeDashoffset={RING * (1 - percent / 100)}
                />
              </svg>
              <span className="ll-progress-value">{percent}%</span>
            </div>
            <div className="ll-progress-copy">
              <h3>Overall completion</h3>
              <div
                className="ll-progress-bar"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Practice completion"
              >
                <span style={{ width: `${percent}%` }} />
              </div>
              <p>
                {overall.completed} of {overall.total} practice scenarios completed
                {userId ? " on your account" : " on this device"}.{" "}
                {percent === 100 ? "Every scenario is complete." : "Keep going — you’re doing great!"}
              </p>
            </div>
            <div className="ll-progress-badge" aria-hidden="true">
              <Trophy />
              <span>Milestone</span>
            </div>
          </div>
        </section>

        <section className="ll-section" aria-labelledby="quick-title">
          <div className="ll-section-head">
            <h2 id="quick-title" className="ll-section-title">
              <Zap aria-hidden="true" /> Quick access
            </h2>
          </div>
          <div className="ll-quick">
            <div className="ll-quick-grid">
              <Link to="/guide" className="ll-quick-link">
                <BookOpen aria-hidden="true" /> Study material
                <ArrowRight aria-hidden="true" className="arrow size-4" />
              </Link>
              <Link to="/practice" className="ll-quick-link">
                <ClipboardCheck aria-hidden="true" /> Practice tests
                <ArrowRight aria-hidden="true" className="arrow size-4" />
              </Link>
              <Link to="/terms" className="ll-quick-link">
                <FileText aria-hidden="true" /> Medical terms
                <ArrowRight aria-hidden="true" className="arrow size-4" />
              </Link>
              <Link to="/preparedness" className="ll-quick-link">
                <BookOpen aria-hidden="true" /> Preparedness
                <ArrowRight aria-hidden="true" className="arrow size-4" />
              </Link>
            </div>
          </div>
        </section>

        <section className="ll-section" aria-labelledby="topics-title">
          <div className="ll-section-head">
            <h2 id="topics-title" className="ll-section-title">
              <Sparkles aria-hidden="true" /> Popular topics
            </h2>
            <Link to="/guide" className="ll-viewall">
              View all <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
          <div className="ll-topics">
            {[
              ["First Aid Basics", "Help when it matters", "/assistant?guide=cpr"],
              ["Health & Wellness", "Stay healthy, stay safe", "/guide"],
              ["Safety Tips", "Be prepared, always", "/preparedness"],
              ["Emergency Guide", "Know what to do", "/guide"],
            ].map(([name, sub, href]) => (
              <a key={name} href={href} className="ll-topic">
                <span className="ll-topic-icon">
                  <BookOpen aria-hidden="true" />
                </span>
                <span>
                  <span className="ll-topic-name">
                    {name} <ArrowRight aria-hidden="true" />
                  </span>
                  <span className="ll-topic-sub">{sub}</span>
                </span>
              </a>
            ))}
          </div>
        </section>

        <div className="ll-note mt-5" role="note">
          <Info aria-hidden="true" />
          <span>
            <strong>Need help with an emergency?</strong>
            Contact local emergency services immediately. Learning content is educational and does
            not replace professional medical advice.
          </span>
        </div>

        <div className="ll-actions mt-4 flex flex-wrap gap-2">
          <Link to="/emergency" className="ll-cta ll-cta--outline">
            Open emergency mode
          </Link>
          <a href="/offline.html" className="ll-viewall">
            Offline page
          </a>
        </div>
      </div>
    </main>
  );
}
