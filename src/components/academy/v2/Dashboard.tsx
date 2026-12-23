import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Check,
  Clock,
  Footprints,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Lock,
  PersonStanding,
  Search,
  Sparkles,
  Stethoscope,
  Swords,
  Target,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { ACADEMY2_INVENTORY } from "@/data/academy/v2";
import { ACHIEVEMENTS } from "@/data/academy/v2/achievements";
import { PASS_RATIO } from "@/lib/academyAssessment";
import { XP_AMOUNTS, type Academy2Dashboard, type Academy2Profile } from "@/lib/academy2";
import { GameZone } from "./GameZone";
import { JourneyMap } from "./JourneyMap";
import { Lifey } from "./Lifey";
import { MedicalArt, artTopicForLesson } from "./MedicalArt";
import { Medal } from "./Medal";
import { ProgressRing } from "./ProgressRing";
import { Bar, Chip, Empty, Section, Stat, label, tx, type Lang } from "./ui";

interface Props {
  lang: Lang;
  learnerName: string;
  dashboard: Academy2Dashboard;
  profile: Academy2Profile;
  onOpenLesson: (lessonId: string) => void;
  onNavigate: (
    view: "path" | "revision" | "achievements" | "exam" | "certificate" | "anatomy" | "cases" | "lab" | "library",
  ) => void;
  onClaimMission: (id: string) => void;
  onClaimWeekly: () => void;
  onGoal: (value: number) => void;
  onFreeze: () => void;
}

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

const BADGE_ICONS: Record<string, LucideIcon> = {
  Footprints,
  PersonStanding,
  HandHeart,
  Search,
  CalendarCheck,
  GraduationCap,
  HeartPulse,
  Stethoscope,
  Award,
};

/** Minutes remaining in the learner's local day, refreshed every 30 s. */
function useResetCountdown() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const totalMinutes = Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { hours, minutes, labelText: `${hours}h ${String(minutes).padStart(2, "0")}m` };
}

/**
 * The academy home. Every number comes from `buildDashboard()` / the profile;
 * there are no sample values. The journey map nodes are real curriculum units,
 * the quests are the engine's own daily missions, the game zone draws from the
 * published lessons and anatomy data, and the progress ring shows the real
 * overall completion figure.
 */
export function Dashboard({
  lang,
  learnerName,
  dashboard,
  profile,
  onOpenLesson,
  onNavigate,
  onClaimMission,
  onClaimWeekly,
  onGoal,
  onFreeze,
}: Props) {
  const recommended = dashboard.recommended;
  const goalRemaining = Math.max(0, dashboard.dailyGoal - dashboard.todayXp);
  const [showGoalPicker, setShowGoalPicker] = useState(false);
  const [goalDraft, setGoalDraft] = useState(profile.dailyGoal);
  const countdown = useResetCountdown();

  const earned = new Set(Object.keys(profile.achievements));
  const showcase = [...ACHIEVEMENTS].sort((a, b) => Number(earned.has(b.id)) - Number(earned.has(a.id))).slice(0, 6);
  const nextGap = dashboard.nextLevel ? Math.max(0, dashboard.nextLevel.minXp - dashboard.xp) : 0;

  const quizzesPassed = Object.values(profile.completions).filter(
    (completion) => completion.completedAt && completion.mastery >= PASS_RATIO * 100,
  ).length;

  const completedQuests = dashboard.missions.filter((mission) => mission.complete).length;
  const currentLessonMastery = recommended ? (profile.completions[recommended.lesson.id]?.mastery ?? 0) : 0;
  const continuePercent = Math.max(0, Math.min(100, currentLessonMastery));
  const chapterXp = recommended
    ? XP_AMOUNTS.lesson + (recommended.lesson.quiz.length > 0 ? XP_AMOUNTS["quiz-pass"] : 0)
    : 0;

  const L = (en: string, hi: string) => tx(lang, { en, hi });

  return (
    <div className="la-home">
      <section className="la-welcome" aria-labelledby="la-welcome-title">
        <div className="la-welcome-arches" aria-hidden="true" />
        <div className="la-welcome-windows" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="la-welcome-particles" aria-hidden="true" />

        <div className="la-welcome-copy">
          <p className="la-eyebrow">
            <Sparkles aria-hidden="true" className="size-3.5" /> Lifeline Academy
          </p>
          <h1 id="la-welcome-title">
            {label(lang, "welcomeBackPrefix")}{" "}
            <span className="la-name">{learnerName || label(lang, "learnerFallback")}</span>!
          </h1>
          <p className="la-welcome-sub">{label(lang, "welcomeReady")}</p>

          <blockquote className="la-welcome-quote">
            <span className="la-quote-mark" aria-hidden="true">
              “
            </span>
            <p>{label(lang, "academyQuote")}</p>
          </blockquote>

          <div className="la-cta-row">
            {recommended ? (
              <button
                type="button"
                className="la-btn la-btn-primary la-btn-lg"
                onClick={() => onOpenLesson(recommended.lesson.id)}
              >
                {dashboard.overall.completed > 0 ? label(lang, "continueLearning") : label(lang, "startFirstLesson")}
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            ) : null}
            <button type="button" className="la-btn la-btn-ghost" onClick={() => onNavigate("path")}>
              {label(lang, "learningPath")}
            </button>
          </div>

          <ul className="la-welcome-chips">
            <li>
              <Sparkles aria-hidden="true" className="size-3.5" /> {label(lang, "level")} {dashboard.level.level} ·{" "}
              {tx(lang, dashboard.level.title)}
            </li>
            <li>
              <Zap aria-hidden="true" className="size-3.5" /> {dashboard.xp} XP
            </li>
            <li>
              <span aria-hidden="true">🔥</span> {dashboard.streak} {label(lang, "dayStreak")}
            </li>
            <li>
              <Target aria-hidden="true" className="size-3.5" /> {Math.min(dashboard.todayXp, dashboard.dailyGoal)}/
              {dashboard.dailyGoal} XP {label(lang, "today")}
            </li>
          </ul>
        </div>

        <div className="la-welcome-art">
          <div className="la-welcome-halo" aria-hidden="true" />
          <div className="la-welcome-arch-frame" aria-hidden="true" />
          <Lifey state="greeting" size={290} className="la-welcome-lifey" interactive title={label(lang, "lifeyName")} />
          <div className="la-bubble la-welcome-bubble">
            <span className="la-bubble-name">{label(lang, "lifeyName")}</span>
            <p>{label(lang, "lifeyIntro")}</p>
          </div>
        </div>
      </section>

      <div className="la-home-layout">
        <div className="la-home-main">
          <div className="la-home-pair">
            <section className="la-card la-continue" aria-labelledby="la-continue-title">
              <header className="la-card-head">
                <div>
                  <p className="la-eyebrow">{label(lang, "recommended")}</p>
                  <h2 id="la-continue-title">{label(lang, "continueLearning")}</h2>
                </div>
                <span className="la-card-medal" aria-hidden="true">
                  <GraduationCap className="size-5" />
                </span>
              </header>

              {recommended ? (
                <div className="la-continue-body">
                  <div className="la-continue-art">
                    <MedicalArt
                      topic={artTopicForLesson(recommended.lesson.id, recommended.world.id)}
                      title={tx(lang, recommended.lesson.title)}
                    />
                    <span className="la-continue-chapter">
                      {label(lang, "chapterLabel")} · {tx(lang, recommended.unit.title)}
                    </span>
                  </div>
                  <div className="la-continue-copy">
                    <p className="la-kicker">
                      {tx(lang, recommended.world.title)} · {recommended.lesson.readingMinutes} {label(lang, "minutes")}
                    </p>
                    <h3 className="la-continue-title">{tx(lang, recommended.lesson.title)}</h3>
                    <p>{tx(lang, recommended.lesson.summary)}</p>
                    <div className="la-continue-progress">
                      <div className="la-inline-row">
                        <span className="la-hint">{L("Chapter progress", "अध्याय प्रगति")}</span>
                        <strong>{continuePercent}%</strong>
                      </div>
                      <Bar value={continuePercent} label={tx(lang, recommended.lesson.title)} />
                    </div>
                    <div className="la-continue-foot">
                      <button
                        type="button"
                        className="la-btn la-btn-primary"
                        onClick={() => onOpenLesson(recommended.lesson.id)}
                      >
                        {label(lang, "continueLearning")} <ArrowRight aria-hidden="true" className="size-4" />
                      </button>
                      <span className="la-reward-chip">+{chapterXp} XP</span>
                    </div>
                  </div>
                </div>
              ) : (
                <Empty>{lang === "hi" ? "सभी प्रकाशित पाठ पूरे हो गए।" : "Every published lesson is complete."}</Empty>
              )}
            </section>

            <section className="la-card la-quests" aria-labelledby="la-quests-title">
              <header className="la-card-head">
                <div>
                  <p className="la-eyebrow">{label(lang, "today")}</p>
                  <h2 id="la-quests-title">{label(lang, "dailyQuests")}</h2>
                </div>
                <div className="la-quest-chibi">
                  <Lifey mood="encouraging" size={62} />
                  <span>{label(lang, "lifeyGotThis")}</span>
                </div>
              </header>

              <div className="la-quest-summary">
                <div className="la-inline-row">
                  <strong>
                    {completedQuests} / {dashboard.missions.length} {L("quests done", "अभियान पूरे")}
                  </strong>
                  <span className="la-reset-timer">
                    <Clock aria-hidden="true" className="size-3.5" /> {label(lang, "resetsIn")} {countdown.labelText}
                  </span>
                </div>
                <Bar value={completedQuests} max={Math.max(1, dashboard.missions.length)} label={label(lang, "dailyQuests")} />
              </div>

              <ul className="la-quest-list">
                {dashboard.missions.map((mission) => (
                  <li key={mission.id} data-complete={mission.complete || undefined}>
                    <span className="la-quest-check" aria-hidden="true">
                      {mission.claimed ? <Check className="size-3.5" /> : mission.complete ? <Check className="size-3.5" /> : null}
                    </span>
                    <div className="la-quest-copy">
                      <strong>{tx(lang, mission.title)}</strong>
                      <p>{tx(lang, mission.description)}</p>
                      <Bar value={mission.progress} max={mission.target} label={tx(lang, mission.title)} />
                      <span className="la-hint">
                        {Math.min(mission.progress, mission.target)} / {mission.target} · {mission.xp} XP
                      </span>
                    </div>
                    <button
                      type="button"
                      className="la-btn la-btn-small"
                      disabled={!mission.complete || mission.claimed}
                      onClick={() => onClaimMission(mission.id)}
                    >
                      {mission.claimed ? label(lang, "claimed") : label(lang, "claim")}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="la-quest-foot">
                <button
                  type="button"
                  className="la-btn la-btn-primary"
                  disabled={!recommended}
                  onClick={() => recommended && onOpenLesson(recommended.lesson.id)}
                >
                  {label(lang, "startQuest")} <ArrowRight aria-hidden="true" className="size-4" />
                </button>
                <p className="la-hint">{label(lang, "questsReset")}</p>
              </div>
            </section>
          </div>

          <JourneyMap lang={lang} profile={profile} onOpenLesson={onOpenLesson} onOpenPath={() => onNavigate("path")} />

          <GameZone lang={lang} onNavigate={(view) => onNavigate(view)} />

          <section className="la-card" aria-labelledby="la-modes-title">
            <header className="la-card-head">
              <div>
                <p className="la-eyebrow">{label(lang, "learningModes")}</p>
                <h2 id="la-modes-title">{label(lang, "learningModes")}</h2>
              </div>
            </header>
            <ul className="la-modes-grid">
              <li>
                <button type="button" className="la-mode-tile" onClick={() => onNavigate("path")}>
                  <Sparkles aria-hidden="true" className="size-6" />
                  <span>{label(lang, "modeLessons")}</span>
                </button>
              </li>
              <li>
                <button type="button" className="la-mode-tile" onClick={() => onNavigate("revision")}>
                  <GraduationCap aria-hidden="true" className="size-6" />
                  <span>{label(lang, "modeQuizzes")}</span>
                </button>
              </li>
              <li>
                <button type="button" className="la-mode-tile" onClick={() => onNavigate("cases")}>
                  <Swords aria-hidden="true" className="size-6" />
                  <span>{label(lang, "modeChallenges")}</span>
                </button>
              </li>
              <li>
                <button type="button" className="la-mode-tile" onClick={() => onNavigate("anatomy")}>
                  <PersonStanding aria-hidden="true" className="size-6" />
                  <span>{label(lang, "modeDiagrams")}</span>
                </button>
              </li>
            </ul>
          </section>

          <section className="la-card la-showcase" aria-labelledby="la-showcase-title">
            <header className="la-card-head">
              <div>
                <p className="la-eyebrow">{label(lang, "achievements")}</p>
                <h2 id="la-showcase-title">{label(lang, "achievementShowcase")}</h2>
              </div>
              <button type="button" className="la-link" onClick={() => onNavigate("achievements")}>
                {label(lang, "allBadges")}
              </button>
            </header>
            <ul className="la-badge-showcase">
              {showcase.map((achievement) => {
                const at = profile.achievements[achievement.id];
                const Icon = BADGE_ICONS[achievement.icon] ?? Award;
                return (
                  <li key={achievement.id} data-earned={at || undefined}>
                    <Medal icon={at ? Icon : Lock} earned={Boolean(at)} size={56} />
                    <div>
                      <strong>{tx(lang, achievement.title)}</strong>
                      <span className="la-hint">{at ? label(lang, "earnedBadge") : tx(lang, achievement.requirement)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="la-hint">
              {earned.size}/{ACHIEVEMENTS.length} {lang === "hi" ? "बैज" : "badges"} · {label(lang, "educationalOnly")}
            </p>
          </section>

          <section className="la-overview" aria-labelledby="la-overview-title">
            <header className="la-section-head">
              <div>
                <p className="la-eyebrow">{label(lang, "progress")}</p>
                <h2 id="la-overview-title">{label(lang, "levelOverview")}</h2>
              </div>
              <Chip tone="gold">
                {label(lang, "level")} {dashboard.level.level} · {dashboard.overall.percent}%
              </Chip>
            </header>

            <div className="la-stat-grid">
              <Stat
                label={label(lang, "lessonsCompleted")}
                value={`${dashboard.overall.completed}/${dashboard.overall.lessons}`}
                hint={`${dashboard.overall.percent}% ${label(lang, "chapters")}`}
              />
              <Stat
                label={label(lang, "chapterQuizzes")}
                value={`${ACADEMY2_INVENTORY.lessons}`}
                hint={`${ACADEMY2_INVENTORY.quizQuestions} ${label(lang, "questions")}`}
              />
              <Stat
                label={label(lang, "questionFormats")}
                value={`${ACADEMY2_INVENTORY.assessmentFormats}`}
                hint={lang === "hi" ? "इंटरैक्टिव प्रारूप" : "interactive formats"}
                tone="blue"
              />
              <Stat
                label={label(lang, "nextReward")}
                value={dashboard.nextLevel ? `${nextGap} XP` : "—"}
                hint={dashboard.nextLevel ? tx(lang, dashboard.nextLevel.title) : label(lang, "educationalOnly")}
                tone="gold"
              />
              <Stat
                label={label(lang, "levelProgress")}
                value={`${dashboard.overall.percent}%`}
                hint={`${dashboard.overall.unitsCompleted}/${dashboard.overall.units} ${label(lang, "units")}`}
                tone="green"
              />
              <Stat
                label={label(lang, "assessmentScore")}
                value={`${dashboard.assessment.percent}%`}
                hint={`${dashboard.assessment.correct}/${dashboard.assessment.total} ${label(lang, "questions")}`}
                tone="red"
              />
            </div>

            <div className="la-overview-foot">
              <div className="la-goal-mini">
                <div>
                  <strong>{label(lang, "dailyGoal")}</strong>
                  <span>
                    {dashboard.todayXp} / {dashboard.dailyGoal} XP
                  </span>
                </div>
                <Bar value={dashboard.todayXp} max={dashboard.dailyGoal} label={label(lang, "dailyGoal")} />
                <button type="button" className="la-link" onClick={() => setShowGoalPicker(!showGoalPicker)}>
                  {label(lang, "changeGoal")}
                </button>
              </div>
              <Link to="/practice" className="la-practice">
                <span className="la-practice-icon" aria-hidden="true">
                  <Swords className="size-5" />
                </span>
                <span>
                  <strong>{lang === "hi" ? "व्यावहारिक चुनौतियाँ" : "Practical challenges"}</strong>
                  <span>
                    {lang === "hi"
                      ? "वास्तविक परिदृश्यों में निर्णय लेकर अभ्यास करें।"
                      : "Practise real scenario decisions in Lifeline Practice."}
                  </span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>

            {showGoalPicker && (
              <div className="la-goal-picker">
                <label htmlFor="la-goal">{label(lang, "chooseGoal")}</label>
                <input
                  id="la-goal"
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={goalDraft}
                  onChange={(event) => setGoalDraft(Number(event.target.value))}
                />
                <div className="la-goal-row">
                  <strong>{goalDraft} XP</strong>
                  <button
                    type="button"
                    className="la-btn la-btn-primary"
                    onClick={() => {
                      onGoal(goalDraft);
                      setShowGoalPicker(false);
                    }}
                  >
                    {label(lang, "saveGoal")}
                  </button>
                </div>
              </div>
            )}
            {dashboard.canFreeze && (
              <div className="la-freeze">
                <p>{label(lang, "freezeExplain")}</p>
                <button type="button" className="la-btn la-btn-ghost" onClick={onFreeze}>
                  ❄️ {label(lang, "useFreeze")}
                </button>
              </div>
            )}
          </section>

          {dashboard.weak.length > 0 && (
            <Section title={label(lang, "weakAreas")}>
              <ul className="la-weak">
                {dashboard.weak.map((row) => (
                  <li key={row.lesson.id}>
                    <div>
                      <strong>{tx(lang, row.lesson.title)}</strong>
                      <p>{tx(lang, row.detail)}</p>
                    </div>
                    <button type="button" className="la-btn la-btn-small" onClick={() => onOpenLesson(row.lesson.id)}>
                      {label(lang, "reviewLesson")}
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <p className="la-hint">
            {label(lang, "contentVersion")} {dashboard.contentVersion} · {dashboard.achievements.length}{" "}
            {lang === "hi" ? "बैज" : "badges"} · {label(lang, "educationalOnly")}
          </p>
        </div>

        <aside className="la-home-rail">
          <section className="la-card la-progress-panel" aria-labelledby="la-progress-title">
            <header className="la-card-head">
              <div>
                <p className="la-eyebrow">{label(lang, "progress")}</p>
                <h2 id="la-progress-title">{label(lang, "yourProgress")}</h2>
              </div>
            </header>

            <div className="la-progress-ring-wrap">
              <ProgressRing
                value={dashboard.overall.percent}
                max={100}
                size={178}
                label={label(lang, "yourProgress")}
                tone="gold"
              >
                <strong>{dashboard.overall.percent}%</strong>
                <span>{L("complete", "पूर्ण")}</span>
              </ProgressRing>
            </div>

            <ul className="la-progress-list">
              <li>
                <span className="la-progress-icon" data-tone="gold" aria-hidden="true">
                  <GraduationCap className="size-4" />
                </span>
                <div>
                  <span>{label(lang, "chaptersCompleted")}</span>
                  <strong>
                    {dashboard.overall.completed} / {dashboard.overall.lessons}
                  </strong>
                </div>
              </li>
              <li>
                <span className="la-progress-icon" data-tone="crimson" aria-hidden="true">
                  <Target className="size-4" />
                </span>
                <div>
                  <span>{label(lang, "quizzesPassed")}</span>
                  <strong>
                    {quizzesPassed} / {dashboard.overall.lessons}
                  </strong>
                </div>
              </li>
              <li>
                <span className="la-progress-icon" data-tone="orange" aria-hidden="true">
                  <span aria-hidden="true">🔥</span>
                </span>
                <div>
                  <span>{label(lang, "currentStreak")}</span>
                  <strong>
                    {dashboard.streak} {label(lang, "days")}
                  </strong>
                </div>
              </li>
              <li>
                <span className="la-progress-icon" data-tone="gold" aria-hidden="true">
                  <Zap className="size-4" />
                </span>
                <div>
                  <span>
                    XP · {label(lang, "level")} {dashboard.level.level}
                  </span>
                  <strong>{dashboard.xp.toLocaleString(lang === "hi" ? "hi-IN" : "en-IN")} XP</strong>
                </div>
              </li>
            </ul>

            <div className="la-laurel">
              <svg viewBox="0 0 180 44" aria-hidden="true" focusable="false">
                <path d="M12 34 C6 24 8 12 20 6 M20 6 C18 14 20 24 26 32 M30 34 C24 26 26 16 36 12 M36 12 C34 20 36 28 40 34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M168 34 C174 24 172 12 160 6 M160 6 C162 14 160 24 154 32 M150 34 C156 26 154 16 144 12 M144 12 C146 20 144 28 140 34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div>
                <strong>{tx(lang, dashboard.level.title)}</strong>
                <span>
                  {earned.size}/{ACHIEVEMENTS.length} {lang === "hi" ? "बैज" : "badges"}
                </span>
              </div>
            </div>
          </section>

          <section className="la-card la-weekly" aria-labelledby="la-weekly-title">
            <header className="la-card-head">
              <div>
                <p className="la-eyebrow">{lang === "hi" ? "साप्ताहिक" : "THIS WEEK"}</p>
                <h2 id="la-weekly-title">{label(lang, "weeklyChallenge")}</h2>
              </div>
              <span className="la-reward-chip">+{dashboard.weekly.xp} XP</span>
            </header>
            <h3>{tx(lang, dashboard.weekly.title)}</h3>
            <p>{tx(lang, dashboard.weekly.description)}</p>
            <Bar value={dashboard.weekly.progress} max={dashboard.weekly.target} label={tx(lang, dashboard.weekly.title)} />
            <div className="la-inline-row">
              <span className="la-hint">
                {Math.min(dashboard.weekly.progress, dashboard.weekly.target)} / {dashboard.weekly.target}
              </span>
              <button
                type="button"
                className="la-btn la-btn-small la-btn-primary"
                disabled={!dashboard.weekly.complete || dashboard.weekly.claimed}
                onClick={onClaimWeekly}
              >
                {dashboard.weekly.claimed ? label(lang, "claimed") : label(lang, "claim")}
              </button>
            </div>
          </section>

          <section className="la-card la-week" aria-labelledby="la-week-title">
            <header className="la-card-head">
              <div>
                <p className="la-eyebrow">{label(lang, "streak")}</p>
                <h2 id="la-week-title">{label(lang, "weeklyActivity")}</h2>
              </div>
              <Chip tone="gold">🔥 {dashboard.streak}</Chip>
            </header>
            <ul className="la-week-days">
              {dashboard.week.map((day) => {
                const weekday = new Date(`${day.date}T12:00:00Z`).getUTCDay();
                return (
                  <li
                    key={day.date}
                    data-met={day.goalMet || undefined}
                    data-frozen={day.frozen || undefined}
                    data-today={day.isToday || undefined}
                  >
                    <span>{DAY_LABELS[weekday]}</span>
                    <i aria-hidden="true">{day.goalMet ? "✓" : day.frozen ? "❄" : day.xp > 0 ? String(day.xp) : ""}</i>
                  </li>
                );
              })}
            </ul>
            <p className="la-hint">{label(lang, "lifeyStreakHint")}</p>
          </section>

          <section className="la-card la-revision" aria-labelledby="la-revision-title">
            <header className="la-card-head">
              <div>
                <p className="la-eyebrow">{label(lang, "revision")}</p>
                <h2 id="la-revision-title">
                  {dashboard.revisionDue > 0 ? label(lang, "revisionDue") : label(lang, "nothingDue")}
                </h2>
              </div>
              <span className="la-card-medal" aria-hidden="true">
                <Target className="size-5" />
              </span>
            </header>
            {dashboard.revisionDue > 0 ? (
              <>
                <p className="la-big-number">
                  {dashboard.revisionDue}
                  <span> {label(lang, "revisionCount")}</span>
                </p>
                <p className="la-hint">
                  {lang === "hi"
                    ? "ये प्रश्न आपके पिछले गलत उत्तरों से आए हैं।"
                    : "These questions come from your own earlier wrong answers."}
                </p>
                <button type="button" className="la-btn la-btn-primary" onClick={() => onNavigate("revision")}>
                  {label(lang, "reviewNow")}
                </button>
              </>
            ) : (
              <Empty>
                {lang === "hi"
                  ? "अभी दोहराने के लिए कुछ नहीं। नया अध्याय शुरू करें।"
                  : "Nothing is due. Start a new chapter and revision will follow your answers."}
              </Empty>
            )}
          </section>

          <section className="la-card la-exam" aria-labelledby="la-exam-title">
            <header className="la-card-head">
              <div>
                <p className="la-eyebrow">{label(lang, "finalExam")}</p>
                <h2 id="la-exam-title">{label(lang, "certificate")}</h2>
              </div>
              <span className="la-card-medal" aria-hidden="true">
                <Award className="size-5" />
              </span>
            </header>
            {profile.finalExam ? (
              <>
                <p>
                  {label(lang, "examPassed")} · {profile.finalExam.percent}%
                </p>
                <div className="la-cta-row">
                  <button type="button" className="la-btn la-btn-primary" onClick={() => onNavigate("certificate")}>
                    {label(lang, "certificate")}
                  </button>
                  <button type="button" className="la-btn la-btn-ghost" onClick={() => onNavigate("exam")}>
                    {label(lang, "retake")}
                  </button>
                </div>
              </>
            ) : dashboard.finalExam.unlocked ? (
              <>
                <p>{label(lang, "examIntro")}</p>
                <button type="button" className="la-btn la-btn-primary" onClick={() => onNavigate("exam")}>
                  {label(lang, "examStart")}
                </button>
              </>
            ) : (
              <>
                <p>{label(lang, "examLocked")}</p>
                <Bar
                  value={dashboard.finalExam.completed}
                  max={dashboard.finalExam.required}
                  label={label(lang, "examRequirement")}
                />
                <p className="la-hint">
                  {dashboard.finalExam.completed} / {dashboard.finalExam.required} {label(lang, "lessons")}
                </p>
              </>
            )}
          </section>

          <p className="la-hint">
            {goalRemaining > 0
              ? L(
                  `${goalRemaining} XP left to meet today's goal.`,
                  `आज का लक्ष्य पूरा करने के लिए ${goalRemaining} XP बाकी।`,
                )
              : L("Today's goal is met. Anything more is a bonus.", "आज का लक्ष्य पूरा। इससे आगे का हर XP बोनस है।")}
          </p>
        </aside>
      </div>
    </div>
  );
}
