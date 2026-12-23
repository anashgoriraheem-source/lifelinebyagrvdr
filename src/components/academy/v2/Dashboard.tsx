import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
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
import { ACADEMY2_INVENTORY, ACADEMY2_PATH, unitIsUnlocked } from "@/data/academy/v2";
import { ACADEMY_STAGES, type AcademyStage } from "@/data/academy/v2/worlds";
import { ACHIEVEMENTS } from "@/data/academy/v2/achievements";
import { PASS_RATIO } from "@/lib/academyAssessment";
import { XP_AMOUNTS, type Academy2Dashboard, type Academy2Profile } from "@/lib/academy2";
import { GameZone } from "./GameZone";
import { Lifey } from "./Lifey";
import { MedicalArt, artTopicForLesson, type ArtTopic } from "./MedicalArt";
import { Medal } from "./Medal";
import { ProgressRing } from "./ProgressRing";
import { BotCompanion, CastleSkyline, GoldCrest, LaurelWreath, TreasureChest } from "./HomeArt";
import { Bar, Chip, Empty, Section, Stat, label, tx, type Lang } from "./ui";

type DashboardView =
  | "path"
  | "revision"
  | "achievements"
  | "exam"
  | "certificate"
  | "anatomy"
  | "cases"
  | "lab"
  | "library";

interface Props {
  lang: Lang;
  learnerName: string;
  dashboard: Academy2Dashboard;
  profile: Academy2Profile;
  onOpenLesson: (lessonId: string) => void;
  onNavigate: (view: DashboardView) => void;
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

/** The organ glyph each curriculum stage shows on the learning journey. */
const STAGE_ART: Record<string, ArtTopic> = {
  foundation: "body",
  explorer: "medicine",
  practitioner: "firstaid",
  advanced: "emergency",
  scholar: "evidence",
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

interface StageRow {
  stage: AcademyStage;
  total: number;
  completed: number;
  percent: number;
  state: "done" | "current" | "locked" | "upcoming";
  firstLessonId?: string;
}

/**
 * The academy home in the supplied reference layout: learner chip row (in the
 * shell), hero with the welcome bubble, the progress ring panel, the level
 * card, the five-stage learning journey, the daily quest, achievements,
 * learning modes and the level-up rewards.
 *
 * Every figure is derived from the learner's own profile — a new learner sees
 * zeros, never a sample value. Controls without a real destination are not
 * rendered.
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
  const [questsOpen, setQuestsOpen] = useState(false);
  const countdown = useResetCountdown();
  const journeyRef = useRef<HTMLUListElement>(null);
  const [journeyScrolls, setJourneyScrolls] = useState(false);

  // The reference arrows only exist when the track really overflows, so they
  // are never a dead control on a wide screen.
  useEffect(() => {
    const track = journeyRef.current;
    if (!track) return;
    const update = () => setJourneyScrolls(track.scrollWidth > track.clientWidth + 4);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(track);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const completed = new Set(
    Object.entries(profile.completions)
      .filter(([, completion]) => completion.completedAt)
      .map(([lessonId]) => lessonId),
  );
  const earned = new Set(Object.keys(profile.achievements));
  const showcase = [...ACHIEVEMENTS]
    .sort((a, b) => Number(earned.has(b.id)) - Number(earned.has(a.id)))
    .slice(0, 6);
  const nextGap = dashboard.nextLevel ? Math.max(0, dashboard.nextLevel.minXp - dashboard.xp) : 0;

  const quizzesPassed = Object.values(profile.completions).filter(
    (completion) => completion.completedAt && completion.mastery >= PASS_RATIO * 100,
  ).length;

  const completedQuests = dashboard.missions.filter((mission) => mission.complete).length;
  const firstName = (learnerName || label(lang, "learnerFallback")).split(/[\s@._-]+/)[0];

  // The five curriculum stages, with their real completion and the real unit
  // gate (60% of the previous unit) deciding whether the stage can be opened.
  const currentStageIndex = ACADEMY_STAGES.findIndex((stage) => {
    const lessons = ACADEMY2_PATH.filter((row) => row.stage.id === stage.id);
    return lessons.some((row) => !completed.has(row.lesson.id));
  });
  const stages: StageRow[] = ACADEMY_STAGES.map((stage, index) => {
    const rows = ACADEMY2_PATH.filter((row) => row.stage.id === stage.id);
    const done = rows.filter((row) => completed.has(row.lesson.id)).length;
    const percent = rows.length > 0 ? Math.round((done / rows.length) * 100) : 0;
    const firstUnit = rows[0]?.unit;
    const unlocked = firstUnit ? unitIsUnlocked(firstUnit.id, completed) : true;
    const firstLessonId = rows.find((row) => !completed.has(row.lesson.id))?.lesson.id ?? rows[0]?.lesson.id;
    const state: StageRow["state"] =
      rows.length > 0 && percent === 100
        ? "done"
        : index === currentStageIndex
          ? "current"
          : !unlocked
            ? "locked"
            : "upcoming";
    return { stage, total: rows.length, completed: done, percent, state, firstLessonId };
  });

  const L = (en: string, hi: string) => tx(lang, { en, hi });

  const scrollJourney = (direction: -1 | 1) => {
    journeyRef.current?.scrollBy({ left: direction * 280, behavior: "smooth" });
  };

  return (
    <div className="lah">
      <div className="lah-top">
        <section className="lah-hero" aria-labelledby="lah-welcome">
          <div className="lah-hero-art" aria-hidden="true">
            <CastleSkyline className="lah-sky" />
            <span className="lah-hero-fade" />
          </div>
          <div className="lah-hero-actors" aria-hidden="true">
            <BotCompanion className="lah-bot" />
            <Lifey state="greeting" size={236} className="lah-guide" interactive title={label(lang, "lifeyName")} />
          </div>

          <div className="lah-bubble">
            <span className="lah-bubble-crown" aria-hidden="true">
              <Crown className="size-4" />
            </span>
            <h1 id="lah-welcome">
              {label(lang, "welcomeBackPrefix")} {learnerName || label(lang, "learnerFallback")}!
            </h1>
            <p>{label(lang, "welcomeReady")}</p>
            <span className="lah-bubble-sign">— Lifey ♥</span>
          </div>

          <div className="lah-hero-cta">
            {recommended ? (
              <button
                type="button"
                className="lah-btn lah-btn-primary"
                onClick={() => onOpenLesson(recommended.lesson.id)}
              >
                {dashboard.overall.completed > 0 ? label(lang, "continueLearning") : label(lang, "startFirstLesson")}
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            ) : null}
            <button type="button" className="lah-btn lah-btn-ghost" onClick={() => onNavigate("path")}>
              {label(lang, "learningPath")}
            </button>
            <span className="lah-hero-note">
              {recommended ? tx(lang, recommended.lesson.title) : L("Every published lesson is complete.", "सभी प्रकाशित पाठ पूरे हो गए।")}
            </span>
          </div>
        </section>

        <section className="lah-panel lah-progress-panel" aria-labelledby="lah-progress-title">
          <header className="lah-panel-head">
            <h2 id="lah-progress-title">{label(lang, "yourProgress")}</h2>
            <button type="button" className="lah-link" onClick={() => onNavigate("achievements")}>
              {L("View Details", "विवरण देखें")} <ArrowRight aria-hidden="true" className="size-3.5" />
            </button>
          </header>

          <div className="lah-progress-body">
            <ProgressRing
              value={dashboard.overall.percent}
              max={100}
              size={108}
              stroke={12}
              label={label(lang, "yourProgress")}
              tone="gold"
              className="lah-ring"
            >
              <strong>{dashboard.overall.percent}%</strong>
            </ProgressRing>
            <ul className="lah-progress-rows">
              <li>
                <span className="lah-row-icon" data-tone="gold" aria-hidden="true">
                  <GraduationCap className="size-4" />
                </span>
                <span>{label(lang, "chaptersCompleted")}</span>
                <strong>
                  {dashboard.overall.completed} / {dashboard.overall.lessons}
                </strong>
              </li>
              <li>
                <span className="lah-row-icon" data-tone="crimson" aria-hidden="true">
                  <Target className="size-4" />
                </span>
                <span>{label(lang, "quizzesPassed")}</span>
                <strong>
                  {quizzesPassed} / {dashboard.overall.lessons}
                </strong>
              </li>
              <li>
                <span className="lah-row-icon" data-tone="violet" aria-hidden="true">
                  <Zap className="size-4" />
                </span>
                <span>{L("Current Level", "वर्तमान स्तर")}</span>
                <strong>{dashboard.level.level}</strong>
              </li>
            </ul>
          </div>
          <p className="lah-ring-caption">{L("Overall Completion", "कुल पूर्णता")}</p>

          <div className="lah-laurel">
            <LaurelWreath className="lah-laurel-art" />
            <span>{L("Keep learning. Every lesson counts.", "सीखते रहें। हर पाठ मायने रखता है।")}</span>
          </div>
        </section>
      </div>

      <div className="lah-row lah-row-three">
        <section className="lah-panel lah-level-card" aria-labelledby="lah-level-title">
          <GoldCrest className="lah-crest" />
          <p className="lah-level-number">{label(lang, "level")}</p>
          <h2 id="lah-level-title" className="lah-level-value">
            {dashboard.level.level}
          </h2>
          <p className="lah-level-title">{tx(lang, dashboard.level.title)}</p>
          <p className="lah-level-next">
            {dashboard.nextLevel ? L("Next Level", "अगला स्तर") : L("Highest level", "उच्चतम स्तर")}
          </p>
          <Bar
            value={dashboard.xpIntoLevel}
            max={Math.max(1, dashboard.levelSpan)}
            label={label(lang, "levelProgress")}
          />
          <p className="lah-level-xp">
            {dashboard.xpIntoLevel} / {dashboard.levelSpan} XP
          </p>
          <a className="lah-link lah-level-rewards" href="#lah-rewards">
            {L("View Rewards", "पुरस्कार देखें")} <ArrowRight aria-hidden="true" className="size-3.5" />
          </a>
        </section>

        <section className="lah-panel lah-journey" aria-labelledby="lah-journey-title">
          <div className="lah-ribbon">
            <h2 id="lah-journey-title">{label(lang, "learningPath")}</h2>
          </div>
          <div className="lah-journey-tools">
            <button
              type="button"
              className="lah-arrow"
              aria-label={L("Previous stage", "पिछला चरण")}
              disabled={!journeyScrolls}
              onClick={() => scrollJourney(-1)}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              className="lah-arrow"
              aria-label={L("Next stage", "अगला चरण")}
              disabled={!journeyScrolls}
              onClick={() => scrollJourney(1)}
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>

          <ul className="lah-journey-track" ref={journeyRef}>
            {stages.map((row) => (
              <li key={row.stage.id} data-state={row.state}>
                <button
                  type="button"
                  className="lah-node"
                  onClick={() =>
                    row.state === "locked" || !row.firstLessonId
                      ? onNavigate("path")
                      : onOpenLesson(row.firstLessonId)
                  }
                  aria-label={`${tx(lang, row.stage.title)} — ${
                    row.state === "done"
                      ? L("complete", "पूर्ण")
                      : row.state === "locked"
                        ? L("locked, open the learning path", "लॉक, अध्ययन पथ खोलें")
                        : `${row.percent}%`
                  }`}
                >
                  <span className="lah-node-ring">
                    <span className="lah-node-art">
                      <MedicalArt topic={STAGE_ART[row.stage.id] ?? "body"} />
                    </span>
                    {row.state === "done" && (
                      <span className="lah-node-badge" data-tone="done" aria-hidden="true">
                        <Check className="size-3.5" />
                      </span>
                    )}
                    {row.state === "locked" && (
                      <span className="lah-node-badge" data-tone="locked" aria-hidden="true">
                        <Lock className="size-3.5" />
                      </span>
                    )}
                    {row.state === "current" && (
                      <span className="lah-node-badge" data-tone="current" aria-hidden="true">
                        <Sparkles className="size-3.5" />
                      </span>
                    )}
                  </span>
                  <span className="lah-node-label">{tx(lang, row.stage.title)}</span>
                  {row.state === "locked" ? (
                    <span className="lah-node-sub">{L("Not started", "शुरू नहीं")}</span>
                  ) : (
                    <span className="lah-node-pill">{row.percent}%</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="lah-panel lah-quest" aria-labelledby="lah-quest-title">
          <header className="lah-panel-head">
            <div className="lah-quest-title">
              <span className="lah-row-icon" data-tone="gold" aria-hidden="true">
                <CalendarCheck className="size-4" />
              </span>
              <h2 id="lah-quest-title">{label(lang, "dailyQuests")}</h2>
            </div>
          </header>
          <p className="lah-reset">
            {label(lang, "resetsIn")} <strong>{countdown.labelText}</strong>
          </p>

          <ul className="lah-quest-list">
            {dashboard.missions.map((mission) => (
              <li key={mission.id} data-complete={mission.complete || undefined}>
                <span className="lah-quest-check" aria-hidden="true">
                  {mission.complete ? <Check className="size-3" /> : null}
                </span>
                <span className="lah-quest-copy">
                  <strong>{tx(lang, mission.title)}</strong>
                  <small>
                    ({Math.min(mission.progress, mission.target)}/{mission.target})
                  </small>
                </span>
                <span className="lah-quest-xp">+{mission.xp} XP</span>
              </li>
            ))}
          </ul>

          <button type="button" className="lah-link lah-quest-all" onClick={() => setQuestsOpen((open) => !open)}>
            {L("View All Quests", "सभी अभियान देखें")} <ArrowRight aria-hidden="true" className="size-3.5" />
          </button>

          {questsOpen && (
            <ul className="lah-quest-detail">
              {dashboard.missions.map((mission) => (
                <li key={mission.id}>
                  <div>
                    <strong>{tx(lang, mission.title)}</strong>
                    <p>{tx(lang, mission.description)}</p>
                  </div>
                  <button
                    type="button"
                    className="lah-btn lah-btn-small"
                    disabled={!mission.complete || mission.claimed}
                    onClick={() => onClaimMission(mission.id)}
                  >
                    {mission.claimed ? label(lang, "claimed") : label(lang, "claim")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="lah-chibi">
          <Lifey mood="encouraging" size={116} />
          <span className="lah-chibi-bubble">{label(lang, "lifeyGotThis")}</span>
        </div>
      </div>

      <div className="lah-row lah-row-three lah-row-lower">
        <section className="lah-panel lah-badges" aria-labelledby="lah-badges-title">
          <header className="lah-panel-head">
            <div className="lah-quest-title">
              <span className="lah-row-icon" data-tone="gold" aria-hidden="true">
                <Award className="size-4" />
              </span>
              <h2 id="lah-badges-title">{label(lang, "achievements")}</h2>
            </div>
            <button type="button" className="lah-link" onClick={() => onNavigate("achievements")}>
              {label(lang, "allBadges")} <ArrowRight aria-hidden="true" className="size-3.5" />
            </button>
          </header>

          <ul className="lah-hexes">
            {showcase.map((achievement) => {
              const at = profile.achievements[achievement.id];
              const Icon = BADGE_ICONS[achievement.icon] ?? Award;
              return (
                <li key={achievement.id} data-earned={at || undefined}>
                  <span className="lah-hex">
                    <Medal icon={at ? Icon : Lock} earned={Boolean(at)} size={38} />
                  </span>
                  <span className="lah-hex-label">{tx(lang, achievement.title)}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="lah-panel lah-modes" aria-labelledby="lah-modes-title">
          <div className="lah-modes-art" aria-hidden="true">
            <MedicalArt topic="heart" />
          </div>
          <div className="lah-modes-body">
            <h2 id="lah-modes-title">{L("Explore More Learning Modes", "और अधिक सीखने के तरीके")}</h2>
            <ul className="lah-modes-grid">
              <li>
                <button type="button" className="lah-mode-tile" onClick={() => onNavigate("path")}>
                  <Sparkles aria-hidden="true" className="size-4" />
                  <span>{label(lang, "modeLessons")}</span>
                </button>
              </li>
              <li>
                <button type="button" className="lah-mode-tile" onClick={() => onNavigate("revision")}>
                  <GraduationCap aria-hidden="true" className="size-4" />
                  <span>{label(lang, "modeQuizzes")}</span>
                </button>
              </li>
              <li>
                <button type="button" className="lah-mode-tile" onClick={() => onNavigate("cases")}>
                  <Swords aria-hidden="true" className="size-4" />
                  <span>{label(lang, "modeChallenges")}</span>
                </button>
              </li>
              <li>
                <button type="button" className="lah-mode-tile" onClick={() => onNavigate("anatomy")}>
                  <PersonStanding aria-hidden="true" className="size-4" />
                  <span>{label(lang, "modeDiagrams")}</span>
                </button>
              </li>
            </ul>
          </div>
        </section>

        <section className="lah-panel lah-rewards" id="lah-rewards" aria-labelledby="lah-rewards-title">
          <TreasureChest className="lah-chest" />
          <div className="lah-rewards-body">
            <h2 id="lah-rewards-title">{L("Level Up Rewards", "स्तर पुरस्कार")}</h2>
            <p>
              {dashboard.nextLevel
                ? L(`Reach Level ${dashboard.nextLevel.level} to unlock:`, `स्तर ${dashboard.nextLevel.level} पर खुलेगा:`)
                : L("You have reached the highest level.", "आप उच्चतम स्तर पर हैं।")}
            </p>
            {dashboard.nextLevel && (
              <>
                <strong className="lah-reward-name">{tx(lang, dashboard.nextLevel.title)}</strong>
                <span className="lah-reward-xp">+{nextGap} XP</span>
              </>
            )}
            <Bar
              value={dashboard.xpIntoLevel}
              max={Math.max(1, dashboard.levelSpan)}
              label={label(lang, "levelProgress")}
            />
            <span className="lah-reward-progress">
              {dashboard.xpIntoLevel} / {dashboard.levelSpan} XP
            </span>
          </div>
        </section>
      </div>

      <div className="lah-more">
        <div className="lah-more-main">
          <GameZone lang={lang} onNavigate={(view) => onNavigate(view)} />

          <section className="la-card la-showcase" aria-labelledby="la-showcase-title">
            <header className="la-card-head">
              <div>
                <p className="la-eyebrow">{label(lang, "progress")}</p>
                <h2 id="la-showcase-title">{label(lang, "levelOverview")}</h2>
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
        </div>

        <aside className="lah-more-rail">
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
          <p className="la-hint">
            {label(lang, "contentVersion")} {dashboard.contentVersion} · {earned.size}/{ACHIEVEMENTS.length}{" "}
            {lang === "hi" ? "बैज" : "badges"} · {label(lang, "educationalOnly")}
          </p>
        </aside>
      </div>
    </div>
  );
}
