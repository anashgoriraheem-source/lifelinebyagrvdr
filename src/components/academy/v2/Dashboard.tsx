import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Check,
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
import { XP_AMOUNTS, type Academy2Dashboard, type Academy2Profile } from "@/lib/academy2";
import { JourneyMap } from "./JourneyMap";
import { Lifey, LifeySay } from "./Lifey";
import { Bar, Chip, Empty, Section, Stat, label, tx, type Lang } from "./ui";

interface Props {
  lang: Lang;
  learnerName: string;
  dashboard: Academy2Dashboard;
  profile: Academy2Profile;
  onOpenLesson: (lessonId: string) => void;
  onNavigate: (view: "path" | "revision" | "achievements" | "exam" | "certificate") => void;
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

/**
 * The academy home. Every number comes from `buildDashboard()` / the profile;
 * there are no sample values. The journey map nodes are real curriculum units
 * and the quests are the engine's own daily missions.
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

  const earned = new Set(Object.keys(profile.achievements));
  const showcase = [...ACHIEVEMENTS].sort((a, b) => Number(earned.has(b.id)) - Number(earned.has(a.id))).slice(0, 6);
  const nextGap = dashboard.nextLevel ? Math.max(0, dashboard.nextLevel.minXp - dashboard.xp) : 0;

  return (
    <div className="la-home">
      <section className="la-welcome" aria-labelledby="la-welcome-title">
        <div className="la-welcome-arches" aria-hidden="true" />
        <div className="la-welcome-copy">
          <p className="la-eyebrow">
            <Sparkles aria-hidden="true" className="size-3.5" /> Lifeline Academy
          </p>
          <h1 id="la-welcome-title">
            {label(lang, "welcomeTitlePrefix")}{" "}
            <span className="la-name">{learnerName || label(lang, "learnerFallback")}</span>!
          </h1>
          <p className="la-welcome-sub">{label(lang, "welcomeTagline")}</p>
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
          <Lifey mood="happy" size={248} className="la-welcome-lifey" />
          <div className="la-bubble la-welcome-bubble">
            <span className="la-bubble-name">{label(lang, "lifeyName")}</span>
            <p>{label(lang, "lifeyIntro")}</p>
          </div>
        </div>
      </section>

      <JourneyMap lang={lang} profile={profile} onOpenLesson={onOpenLesson} onOpenPath={() => onNavigate("path")} />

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

      <div className="la-columns">
        <section className="la-card la-continue" aria-labelledby="la-continue-title">
          <header className="la-card-head">
            <div>
              <p className="la-eyebrow">{label(lang, "recommended")}</p>
              <h2 id="la-continue-title">{recommended ? tx(lang, recommended.world.title) : label(lang, "learningPath")}</h2>
            </div>
            <span className="la-card-medal" aria-hidden="true">
              <GraduationCap className="size-5" />
            </span>
          </header>
          {recommended ? (
            <>
              <p className="la-kicker">
                {label(lang, "chapterLabel")} · {tx(lang, recommended.unit.title)} · {recommended.lesson.readingMinutes}{" "}
                {label(lang, "minutes")}
              </p>
              <h3 className="la-continue-title">{tx(lang, recommended.lesson.title)}</h3>
              <p>{tx(lang, recommended.lesson.summary)}</p>
              <div className="la-continue-foot">
                <button
                  type="button"
                  className="la-btn la-btn-primary"
                  onClick={() => onOpenLesson(recommended.lesson.id)}
                >
                  <Zap aria-hidden="true" className="size-4" /> {label(lang, "startLesson")}
                </button>
                <span className="la-hint">
                  +{XP_AMOUNTS.lesson + (recommended.lesson.quiz.length > 0 ? XP_AMOUNTS["quiz-pass"] : 0)} XP
                </span>
              </div>
            </>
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
            <Lifey mood="encouraging" size={74} />
          </header>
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
          <p className="la-hint">{label(lang, "questsReset")}</p>
        </section>
      </div>

      <div className="la-columns">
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
                  <span className="la-badge-medal" aria-hidden="true">
                    {at ? <Icon className="size-5" /> : <Lock className="size-4" />}
                  </span>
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

        <div className="la-stack">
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
        </div>
      </div>

      <div className="la-columns">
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
            <Empty>{lang === "hi" ? "अभी दोहराने के लिए कुछ नहीं। नया अध्याय शुरू करें।" : "Nothing is due. Start a new chapter and revision will follow your answers."}</Empty>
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
      </div>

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
  );
}
