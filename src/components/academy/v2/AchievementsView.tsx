import {
  Award,
  CalendarCheck,
  Footprints,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Lock,
  PersonStanding,
  Search,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import type { Academy2Dashboard, Academy2Profile } from "@/lib/academy2";
import { streakCalendar } from "@/lib/academy2";
import { ACHIEVEMENTS, STREAK_MILESTONES } from "@/data/academy/v2/achievements";
import { Bar, Chip, Section, label, tx, type Lang } from "./ui";
import { LifeySay } from "./Lifey";
import { Medal } from "./Medal";
import { ProgressRing } from "./ProgressRing";

interface Props {
  lang: Lang;
  profile: Academy2Profile;
  dashboard: Academy2Dashboard;
}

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

export function AchievementsView({ lang, profile, dashboard }: Props) {
  const calendar = streakCalendar(profile, new Date(), 35);
  const unlocked = ACHIEVEMENTS.filter((achievement) => profile.achievements[achievement.id]);

  return (
    <div className="ac2-achievements">
      <header className="ac2-page-head la-page-head-rich">
        <div>
          <p className="la-eyebrow">{label(lang, "progress")}</p>
          <h1>{label(lang, "achievements")}</h1>
          <p className="ac2-hint">
            {unlocked.length}/{ACHIEVEMENTS.length} {lang === "hi" ? "बैज" : "badges"} ·{" "}
            {label(lang, "educationalOnly")}
          </p>
        </div>
        <ProgressRing
          value={unlocked.length}
          max={ACHIEVEMENTS.length}
          size={124}
          tone="gold"
          label={label(lang, "achievements")}
        >
          <strong>{unlocked.length}</strong>
          <span>/ {ACHIEVEMENTS.length}</span>
        </ProgressRing>
      </header>

      <div className="la-page-guide">
        <LifeySay
          lang={lang}
          state={unlocked.length > 0 ? "achievement_unlocked" : "encouraging"}
          size={112}
          text={label(lang, unlocked.length > 0 ? "lifeyCelebrate" : "lifeyEncourage")}
        />
      </div>

      <Section title={label(lang, "allBadges")}>
        <ul className="ac2-badge-grid la-badge-grid">
          {ACHIEVEMENTS.map((achievement) => {
            const at = profile.achievements[achievement.id];
            const Icon = BADGE_ICONS[achievement.icon] ?? Award;
            return (
              <li key={achievement.id} data-unlocked={at || undefined}>
                <Medal icon={at ? Icon : Lock} earned={Boolean(at)} size={68} />
                <div>
                  <h3>{tx(lang, achievement.title)}</h3>
                  <p>{tx(lang, achievement.description)}</p>
                  <p className="ac2-hint">{tx(lang, achievement.requirement)}</p>
                  <Chip tone={at ? "green" : "neutral"}>
                    {at ? `${label(lang, "unlocked")} · ${new Date(at).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN")}` : label(lang, "locked")}
                  </Chip>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title={label(lang, "streak")} aside={<Chip tone="gold">🔥 {dashboard.streak} {label(lang, "days")}</Chip>}>
        <div className="ac2-streak-head">
          <div>
            <p className="ac2-big-number">
              {dashboard.streak}
              <span> {label(lang, "dayStreak")}</span>
            </p>
            <p className="ac2-hint">
              {label(lang, "longestStreak")}: {dashboard.longestStreak} {label(lang, "days")} ·{" "}
              {label(lang, "freezeExplain")}
            </p>
          </div>
          <Bar value={dashboard.todayXp} max={dashboard.dailyGoal} label={label(lang, "dailyGoal")} />
        </div>

        <ol className="ac2-calendar" aria-label={label(lang, "streak")}>
          {calendar.map((day) => (
            <li
              key={day.date}
              data-met={day.goalMet || undefined}
              data-frozen={day.frozen || undefined}
              data-today={day.isToday || undefined}
              title={`${day.date}: ${day.xp} XP`}
            >
              <span aria-hidden="true">
                {day.goalMet ? "✓" : day.frozen ? "❄" : ""}
              </span>
              <span className="sr-only">
                {day.date}: {day.goalMet ? label(lang, "goalMet") : `${day.xp} XP`}
              </span>
            </li>
          ))}
        </ol>

        <h3>{label(lang, "streakMilestones")}</h3>
        <ul className="ac2-milestones">
          {STREAK_MILESTONES.map((milestone) => (
            <li key={milestone} data-reached={dashboard.longestStreak >= milestone || undefined}>
              <span aria-hidden="true">{dashboard.longestStreak >= milestone ? "★" : "☆"}</span>
              {milestone} {label(lang, "days")}
            </li>
          ))}
        </ul>
        <p className="ac2-hint">
          {lang === "hi"
            ? "लय केवल दैनिक लक्ष्य पूरा होने पर बढ़ती है। एक छूटा दिन फ़्रीज़ से ढका जा सकता है; कोई दंड नहीं।"
            : "The streak grows only when the daily goal is met. A missed day can be covered by a freeze, with no penalty."}
        </p>
      </Section>
    </div>
  );
}
