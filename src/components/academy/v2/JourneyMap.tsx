import {
  Baby,
  Brain,
  Check,
  CloudLightning,
  HandHeart,
  HeartPulse,
  Lock,
  Microscope,
  PersonStanding,
  Pill,
  ShieldCheck,
  Siren,
  Stethoscope,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  ACADEMY2_UNIT_COVERAGE,
  ACADEMY2_WORLD_COVERAGE,
  ACADEMY_STAGES,
  unitIsUnlocked,
  type WorldCoverage,
} from "@/data/academy/v2";
import { XP_AMOUNTS, type Academy2Profile } from "@/lib/academy2";
import { label, tx, type Lang } from "./ui";

/**
 * The interactive journey map.
 *
 * Every node is a real world from the curriculum. A node is "open" when at
 * least one of its published units is unlocked by the same 60% rule the path
 * view uses, "done" when every published lesson in it is complete, and
 * "locked" otherwise. XP counts come from the engine's own award amounts, so
 * the map cannot promise a reward the app does not pay.
 */

const WORLD_ICONS: Record<string, LucideIcon> = {
  PersonStanding,
  Microscope,
  Siren,
  HandHeart,
  HeartPulse,
  Stethoscope,
  Users,
  CloudLightning,
  Pill,
  Brain,
  Baby,
  ShieldCheck,
};

const CHAPTER_XP = XP_AMOUNTS.lesson + XP_AMOUNTS["quiz-pass"];

interface Props {
  lang: Lang;
  profile: Academy2Profile;
  onOpenLesson: (lessonId: string) => void;
  onOpenPath: () => void;
}

export function JourneyMap({ lang, profile, onOpenLesson, onOpenPath }: Props) {
  const completed = new Set(
    Object.values(profile.completions)
      .filter((completion) => completion.completedAt)
      .map((completion) => completion.lessonId),
  );

  const rows = ACADEMY2_WORLD_COVERAGE.map((world) => describeWorld(world, completed));
  const activeStageId = ACADEMY_STAGES.find((stage) => {
    const stageRows = rows.filter((row) => row.world.stage.id === stage.id);
    return stageRows.some((row) => row.done < row.total);
  })?.id;

  return (
    <section className="la-journey" aria-labelledby="la-journey-title">
      <header className="la-section-head">
        <div>
          <p className="la-eyebrow">{lang === "hi" ? "पथ" : "THE PATH"}</p>
          <h2 id="la-journey-title">{label(lang, "journeyTitle")}</h2>
          <p className="la-section-sub">{label(lang, "journeyHint")}</p>
        </div>
        <button type="button" className="la-btn la-btn-ghost" onClick={onOpenPath}>
          {label(lang, "openFullPath")}
        </button>
      </header>

      <ol className="la-stages" aria-label={lang === "hi" ? "अकादमी स्तर" : "Academy levels"}>
        {ACADEMY_STAGES.map((stage) => {
          const stageRows = rows.filter((row) => row.world.stage.id === stage.id);
          const done = stageRows.reduce((total, row) => total + row.done, 0);
          const total = stageRows.reduce((total, row) => total + row.total, 0);
          return (
            <li
              key={stage.id}
              data-active={stage.id === activeStageId || undefined}
              data-complete={(total > 0 && done === total) || undefined}
            >
              <span className="la-stage-num">{stage.index}</span>
              <span className="la-stage-name">{tx(lang, stage.title)}</span>
              <span className="la-stage-count">
                {done}/{total}
              </span>
            </li>
          );
        })}
      </ol>

      <ol className="la-map">
        {rows.map((row, index) => {
          const Icon = WORLD_ICONS[row.world.world.icon] ?? ShieldCheck;
          const locked = !row.open;
          return (
            <li
              key={row.world.world.id}
              data-state={row.done === row.total && row.total > 0 ? "done" : locked ? "locked" : "open"}
              data-side={index % 2 === 0 ? "left" : "right"}
            >
              <button
                type="button"
                className="la-node"
                onClick={() => (locked ? onOpenPath() : onOpenLesson(row.nextLessonId))}
                aria-label={`${label(lang, "world")} ${row.world.world.index}: ${tx(lang, row.world.world.title)}${
                  locked ? ` — ${label(lang, "lockedWorldHint")}` : ""
                }`}
              >
                <span className="la-node-medal" aria-hidden="true">
                  {row.done === row.total && row.total > 0 ? <Check /> : <Icon />}
                  <span className="la-node-index">{row.world.world.index}</span>
                  {locked && (
                    <span className="la-node-lock">
                      <Lock />
                    </span>
                  )}
                </span>
                <span className="la-node-copy">
                  <span className="la-node-kicker">
                    {label(lang, "level")} {row.world.stage.index} · {tx(lang, row.world.stage.title)}
                  </span>
                  <strong>{tx(lang, row.world.world.title)}</strong>
                  <span className="la-node-meta">
                    {row.done}/{row.total} {label(lang, "chapters")} · {row.remaining * CHAPTER_XP} {label(lang, "xpLeft")}
                  </span>
                  <span className="la-node-track" aria-hidden="true">
                    <span style={{ width: `${row.total ? (row.done / row.total) * 100 : 0}%` }} />
                  </span>
                  {locked && <span className="la-node-hint">{label(lang, "lockedWorldHint")}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <p className="la-hint">
        {label(lang, "baseXpHint")} {label(lang, "educationalOnly")}
      </p>
    </section>
  );
}

function describeWorld(world: WorldCoverage, completed: Set<string>) {
  const publishedUnits = ACADEMY2_UNIT_COVERAGE.filter(
    (row) => row.world.id === world.world.id && row.state === "published",
  );
  const open = publishedUnits.some((row) => unitIsUnlocked(row.unit.id, completed));
  const done = world.lessons.filter((lesson) => completed.has(lesson.id)).length;
  const next = world.lessons.find((lesson) => !completed.has(lesson.id)) ?? world.lessons[0];
  return {
    world,
    open,
    done,
    total: world.lessons.length,
    remaining: world.lessons.length - done,
    nextLessonId: next?.id ?? "",
  };
}
