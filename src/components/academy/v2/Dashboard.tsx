import { useState } from "react";
import type { Academy2Dashboard, Academy2Profile } from "@/lib/academy2";
import { Bar, Chip, Empty, Section, Stat, label, tx, type Lang } from "./ui";

interface Props {
  lang: Lang;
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

export function Dashboard({
  lang,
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

  return (
    <div className="ac2-dashboard">
      <section className="ac2-hero">
        <div className="ac2-hero-copy">
          <p className="ac2-kicker">{label(lang, "academy")}</p>
          <h1>{label(lang, "welcome")}</h1>
          <p className="ac2-hero-body">{label(lang, "welcomeBody")}</p>
          <div className="ac2-hero-actions">
            {recommended ? (
              <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => onOpenLesson(recommended.lesson.id)}>
                {dashboard.overall.completed > 0 ? label(lang, "continueLearning") : label(lang, "startFirstLesson")}
              </button>
            ) : null}
            <button type="button" className="ac2-btn" onClick={() => onNavigate("path")}>
              {label(lang, "learningPath")}
            </button>
          </div>
        </div>
        <div className="ac2-level-card">
          <div className="ac2-level-top">
            <span className="ac2-level-number">{dashboard.level.level}</span>
            <div>
              <strong>{tx(lang, dashboard.level.title)}</strong>
              <p>
                {dashboard.xp} {label(lang, "xp")}
                {dashboard.nextLevel ? ` · ${dashboard.nextLevel.minXp - dashboard.xp} ${label(lang, "toNextLevel")}` : ""}
              </p>
            </div>
          </div>
          <Bar value={dashboard.xpIntoLevel} max={dashboard.levelSpan} label={label(lang, "toNextLevel")} />
          <div className="ac2-level-foot">
            <Chip tone="gold">🔥 {dashboard.streak} {label(lang, "dayStreak")}</Chip>
            <Chip tone="blue">
              {label(lang, "longestStreak")} {dashboard.longestStreak}
            </Chip>
          </div>
        </div>
      </section>

      <div className="ac2-grid-2">
        <section className="ac2-card ac2-goal" data-done={dashboard.goalMet || undefined}>
          <div className="ac2-card-head">
            <h2>{label(lang, "dailyGoal")}</h2>
            <button type="button" className="ac2-link" onClick={() => setShowGoalPicker(!showGoalPicker)}>
              {label(lang, "changeGoal")}
            </button>
          </div>
          <p className="ac2-big-number">
            {dashboard.todayXp}
            <span> / {dashboard.dailyGoal} {label(lang, "xp")}</span>
          </p>
          <Bar value={dashboard.todayXp} max={dashboard.dailyGoal} label={label(lang, "dailyGoal")} />
          <p className="ac2-hint">
            {dashboard.goalMet ? label(lang, "goalMet") : `${goalRemaining} ${label(lang, "goalLeft")}`}
          </p>
          {showGoalPicker && (
            <div className="ac2-goal-picker">
              <label htmlFor="ac2-goal">{label(lang, "chooseGoal")}</label>
              <input
                id="ac2-goal"
                type="range"
                min={10}
                max={120}
                step={5}
                value={goalDraft}
                onChange={(event) => setGoalDraft(Number(event.target.value))}
              />
              <div className="ac2-goal-row">
                <strong>{goalDraft} XP</strong>
                <button
                  type="button"
                  className="ac2-btn ac2-btn-primary"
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
            <div className="ac2-freeze">
              <p>{label(lang, "freezeExplain")}</p>
              <button type="button" className="ac2-btn" onClick={onFreeze}>
                ❄️ {label(lang, "useFreeze")}
              </button>
            </div>
          )}
        </section>

        <section className="ac2-card">
          <div className="ac2-card-head">
            <h2>{label(lang, "weeklyActivity")}</h2>
            <span className="ac2-hint">{dashboard.streak} {label(lang, "dayStreak")}</span>
          </div>
          <ul className="ac2-week">
            {dashboard.week.map((day) => {
              const weekday = new Date(`${day.date}T12:00:00Z`).getUTCDay();
              return (
                <li key={day.date} data-met={day.goalMet || undefined} data-frozen={day.frozen || undefined} data-today={day.isToday || undefined}>
                  <span>{DAY_LABELS[weekday]}</span>
                  <i aria-hidden="true">{day.goalMet ? "✓" : day.frozen ? "❄" : day.xp > 0 ? String(day.xp) : ""}</i>
                </li>
              );
            })}
          </ul>
          <p className="ac2-hint">
            {lang === "hi"
              ? "एक दिन लय में गिना जाता है केवल जब दैनिक लक्ष्य पूरा हो। ऐप खोलना पर्याप्त नहीं।"
              : "A day counts toward the streak only when the daily goal is met. Opening the app is not enough."}
          </p>
        </section>
      </div>

      <div className="ac2-stats">
        <Stat label={label(lang, "lessonsCompleted")} value={`${dashboard.overall.completed}/${dashboard.overall.lessons}`} hint={`${dashboard.overall.percent}%`} />
        <Stat label={label(lang, "unitsCompleted")} value={`${dashboard.overall.unitsCompleted}/${dashboard.overall.units}`} hint={`${dashboard.overall.worldsStarted}/${dashboard.overall.worlds} ${label(lang, "worldsStarted")}`} />
        <Stat label={label(lang, "assessmentScore")} value={`${dashboard.assessment.percent}%`} hint={`${dashboard.assessment.correct}/${dashboard.assessment.total} ${label(lang, "questions")}`} tone="green" />
        <Stat label={label(lang, "masteryAverage")} value={`${dashboard.masteryAverage}%`} hint={label(lang, "mastery")} tone="blue" />
      </div>

      <div className="ac2-grid-2">
        <section className="ac2-card ac2-recommend">
          <div className="ac2-card-head">
            <h2>{label(lang, "recommended")}</h2>
          </div>
          {recommended ? (
            <>
              <p className="ac2-kicker">{tx(lang, recommended.world.title)}</p>
              <h3>{tx(lang, recommended.lesson.title)}</h3>
              <p>{tx(lang, recommended.lesson.summary)}</p>
              <p className="ac2-hint">
                {tx(lang, recommended.unit.title)} · {recommended.lesson.readingMinutes} {label(lang, "minutes")}
              </p>
              <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => onOpenLesson(recommended.lesson.id)}>
                {label(lang, "startLesson")}
              </button>
            </>
          ) : (
            <Empty>{lang === "hi" ? "सभी प्रकाशित पाठ पूरे हो गए।" : "Every published lesson is complete."}</Empty>
          )}
        </section>

        <section className="ac2-card">
          <div className="ac2-card-head">
            <h2>{label(lang, "revision")}</h2>
            {dashboard.revisionDue > 0 && (
              <button type="button" className="ac2-link" onClick={() => onNavigate("revision")}>
                {label(lang, "startRevision")}
              </button>
            )}
          </div>
          {dashboard.revisionDue > 0 ? (
            <>
              <p className="ac2-big-number">
                {dashboard.revisionDue}
                <span> {label(lang, "revisionCount")}</span>
              </p>
              <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => onNavigate("revision")}>
                {label(lang, "reviewNow")}
              </button>
            </>
          ) : (
            <Empty>{label(lang, "nothingDue")}</Empty>
          )}
        </section>
      </div>

      <div className="ac2-grid-2">
        <section className="ac2-card">
          <div className="ac2-card-head">
            <h2>{label(lang, "missions")}</h2>
          </div>
          <ul className="ac2-missions">
            {dashboard.missions.map((mission) => (
              <li key={mission.id} data-complete={mission.complete || undefined}>
                <div>
                  <strong>{tx(lang, mission.title)}</strong>
                  <p>{tx(lang, mission.description)}</p>
                  <Bar value={mission.progress} max={mission.target} label={tx(lang, mission.title)} />
                  <span className="ac2-hint">
                    {Math.min(mission.progress, mission.target)} / {mission.target} · {mission.xp} XP
                  </span>
                </div>
                <button
                  type="button"
                  className="ac2-btn"
                  disabled={!mission.complete || mission.claimed}
                  onClick={() => onClaimMission(mission.id)}
                >
                  {mission.claimed ? label(lang, "claimed") : label(lang, "claim")}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="ac2-card">
          <div className="ac2-card-head">
            <h2>{label(lang, "weeklyChallenge")}</h2>
          </div>
          <h3>{tx(lang, dashboard.weekly.title)}</h3>
          <p>{tx(lang, dashboard.weekly.description)}</p>
          <Bar value={dashboard.weekly.progress} max={dashboard.weekly.target} label={tx(lang, dashboard.weekly.title)} />
          <p className="ac2-hint">
            {Math.min(dashboard.weekly.progress, dashboard.weekly.target)} / {dashboard.weekly.target} · {dashboard.weekly.xp} XP
          </p>
          <button
            type="button"
            className="ac2-btn ac2-btn-primary"
            disabled={!dashboard.weekly.complete || dashboard.weekly.claimed}
            onClick={onClaimWeekly}
          >
            {dashboard.weekly.claimed ? label(lang, "claimed") : label(lang, "claim")}
          </button>
        </section>
      </div>

      {dashboard.weak.length > 0 && (
        <Section title={label(lang, "weakAreas")}>
          <ul className="ac2-weak">
            {dashboard.weak.map((row) => (
              <li key={row.lesson.id}>
                <div>
                  <strong>{tx(lang, row.lesson.title)}</strong>
                  <p>{tx(lang, row.detail)}</p>
                </div>
                <button type="button" className="ac2-btn" onClick={() => onOpenLesson(row.lesson.id)}>
                  {label(lang, "reviewLesson")}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="ac2-grid-2">
        <section className="ac2-card">
          <div className="ac2-card-head">
            <h2>{label(lang, "achievements")}</h2>
            <button type="button" className="ac2-link" onClick={() => onNavigate("achievements")}>
              {label(lang, "allBadges")}
            </button>
          </div>
          {dashboard.achievements.length > 0 ? (
            <ul className="ac2-badges-inline">
              {dashboard.achievements.map((achievement) => (
                <li key={achievement.id}>
                  <span aria-hidden="true">★</span>
                  <div>
                    <strong>{tx(lang, achievement.title)}</strong>
                    <p>{tx(lang, achievement.requirement)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>
              {lang === "hi"
                ? "पहला बैज पहला पूरा पाठ करने पर मिलेगा।"
                : "Your first badge unlocks with your first completed lesson."}
            </Empty>
          )}
        </section>

        <section className="ac2-card ac2-exam-card">
          <div className="ac2-card-head">
            <h2>{label(lang, "finalExam")}</h2>
          </div>
          {profile.finalExam ? (
            <>
              <p className="ac2-hint">
                {label(lang, "examPassed")} · {profile.finalExam.percent}%
              </p>
              <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => onNavigate("certificate")}>
                {label(lang, "certificate")}
              </button>
            </>
          ) : dashboard.finalExam.unlocked ? (
            <>
              <p>{label(lang, "examIntro")}</p>
              <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => onNavigate("exam")}>
                {label(lang, "examStart")}
              </button>
            </>
          ) : (
            <>
              <p>{label(lang, "examLocked")}</p>
              <Bar value={dashboard.finalExam.completed} max={dashboard.finalExam.required} label={label(lang, "examRequirement")} />
              <p className="ac2-hint">
                {dashboard.finalExam.completed} / {dashboard.finalExam.required} {label(lang, "lessons")}
              </p>
            </>
          )}
        </section>
      </div>

      <p className="ac2-hint">
        {label(lang, "contentVersion")} {dashboard.contentVersion} · {dashboard.achievements.length}{" "}
        {lang === "hi" ? "बैज" : "badges"}
        {dashboard.achievements.length > 0
          ? ` · ${dashboard.achievements.map((row) => tx(lang, row.title)).join(", ")}`
          : ""}
      </p>
    </div>
  );
}
