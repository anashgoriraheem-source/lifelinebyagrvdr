import type { Academy2Profile } from "@/lib/academy2";
import { lessonView } from "@/lib/academy2";
import {
  ACADEMY2_WORLD_COVERAGE,
  ACADEMY_STAGES,
  UNIT_UNLOCK_RATIO,
  completionRatio,
  lessonsForUnit,
  unitIsUnlocked,
  unitUnlockRequirement,
  type UnitCoverage,
  type WorldCoverage,
} from "@/data/academy/v2";
import { Bar, Chip, Empty, MasteryChip, label, tx, type Lang } from "./ui";
import { LifeySay } from "./Lifey";
import { MedicalArt, artTopicForLesson } from "./MedicalArt";

interface Props {
  lang: Lang;
  profile: Academy2Profile;
  onOpenLesson: (lessonId: string) => void;
}

export function LearningPath({ lang, profile, onOpenLesson }: Props) {
  const completed = new Set(
    Object.values(profile.completions)
      .filter((completion) => completion.completedAt)
      .map((completion) => completion.lessonId),
  );

  return (
    <div className="ac2-path">
      <header className="ac2-page-head">
        <h1>{label(lang, "learningPath")}</h1>
        <p className="ac2-hint">
          {ACADEMY2_WORLD_COVERAGE.length} {label(lang, "worlds")} ·{" "}
          {ACADEMY2_WORLD_COVERAGE.reduce((total, row) => total + row.units.length, 0)} {label(lang, "units")} ·{" "}
          {label(lang, "lockedUnit")}: {label(lang, "unlockHint")}
        </p>
      </header>

      <div className="la-page-guide">
        <LifeySay lang={lang} mood="teaching" size={108} text={label(lang, "journeyHint")} />
      </div>

      {ACADEMY_STAGES.map((stage) => {
        const worlds = ACADEMY2_WORLD_COVERAGE.filter((row) => row.stage.id === stage.id);
        return (
          <section key={stage.id} className="ac2-stage" aria-labelledby={`ac2-stage-${stage.id}`}>
            <div className="ac2-stage-head">
              <span className="ac2-stage-index">{stage.index}</span>
              <div>
                <h2 id={`ac2-stage-${stage.id}`}>{tx(lang, stage.title)}</h2>
                <p className="ac2-hint">{tx(lang, stage.subtitle)}</p>
                <p className="ac2-stage-note">{tx(lang, stage.note)}</p>
              </div>
            </div>
            {worlds.map((world) => (
              <WorldBlock
                key={world.world.id}
                lang={lang}
                world={world}
                profile={profile}
                completed={completed}
                onOpenLesson={onOpenLesson}
              />
            ))}
          </section>
        );
      })}
    </div>
  );
}

function WorldBlock({
  lang,
  world,
  profile,
  completed,
  onOpenLesson,
}: {
  lang: Lang;
  world: WorldCoverage;
  profile: Academy2Profile;
  completed: Set<string>;
  onOpenLesson: (lessonId: string) => void;
}) {
  const done = world.lessons.filter((lesson) => completed.has(lesson.id)).length;
  const published = world.lessons.length;

  return (
    <article className="ac2-world">
      <header className="ac2-world-head">
        <div className="la-world-art">
          <MedicalArt topic={artTopicForLesson(world.lessons[0]?.id, world.world.id)} />
        </div>
        <div className="la-world-heading">
          <p className="ac2-kicker">
            {lang === "hi" ? "दुनिया" : "World"} {world.world.index}
          </p>
          <h3>{tx(lang, world.world.title)}</h3>
          <p>{tx(lang, world.world.subtitle)}</p>
        </div>
        <div className="ac2-world-progress">
          <Chip tone={done === published && published > 0 ? "green" : "neutral"}>
            {done}/{published} {label(lang, "lessons")}
          </Chip>
          <Bar value={done} max={Math.max(1, published)} label={tx(lang, world.world.title)} />
        </div>
      </header>

      <ol className="ac2-units">
        {world.units.map((row) => (
          <UnitBlock
            key={row.unit.id}
            lang={lang}
            row={row}
            profile={profile}
            completed={completed}
            onOpenLesson={onOpenLesson}
          />
        ))}
      </ol>
    </article>
  );
}

function UnitBlock({
  lang,
  row,
  profile,
  completed,
  onOpenLesson,
}: {
  lang: Lang;
  row: UnitCoverage;
  profile: Academy2Profile;
  completed: Set<string>;
  onOpenLesson: (lessonId: string) => void;
}) {
  const lessons = lessonsForUnit(row.unit);
  const unlocked = row.state === "published" ? unitIsUnlocked(row.unit.id, completed) : false;
  const previous = unitUnlockRequirement(row.unit.id);
  const ratio = completionRatio(lessons, completed);
  const previousRatio = previous ? completionRatio(lessonsForUnit(previous), completed) : 1;

  return (
    <li className="ac2-unit" data-state={row.state} data-locked={!unlocked || undefined}>
      <div className="ac2-unit-head">
        <div>
          <span className="ac2-unit-index">
            {label(lang, "unit")} {row.unit.index}
          </span>
          <h4>{tx(lang, row.unit.title)}</h4>
          <p>{tx(lang, row.unit.summary)}</p>
        </div>
        {row.state === "in-preparation" ? (
          <Chip tone="neutral">{label(lang, "inPreparation")}</Chip>
        ) : !unlocked ? (
          <Chip tone="amber">🔒 {label(lang, "lockedUnit")}</Chip>
        ) : (
          <Chip tone={ratio >= 1 ? "green" : ratio > 0 ? "gold" : "neutral"}>
            {Math.round(ratio * 100)}%
          </Chip>
        )}
      </div>

      {row.state === "in-preparation" ? (
        <div className="ac2-planned">
          <p className="ac2-hint">{label(lang, "plannedTopics")}</p>
          <ul>
            {row.planned.map((topic, index) => (
              <li key={index}>{tx(lang, topic)}</li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          {!unlocked && (
            <p className="ac2-unlock-hint">
              {label(lang, "unlockHint")} ({Math.round(Math.min(previousRatio, UNIT_UNLOCK_RATIO) * 100)}/
              {Math.round(UNIT_UNLOCK_RATIO * 100)}%)
            </p>
          )}
          <ul className="ac2-lessons">
            {lessons.map((lesson, index) => {
              const view = lessonView(profile, lesson);
              return (
                <li key={lesson.id} data-done={view.completed || undefined}>
                  <span className="ac2-lesson-dot" aria-hidden="true">
                    {view.completed ? "✓" : index + 1}
                  </span>
                  <div className="ac2-lesson-main">
                    <strong>{tx(lang, lesson.title)}</strong>
                    <p>{tx(lang, lesson.summary)}</p>
                    <div className="ac2-lesson-meta">
                      <MasteryChip lang={lang} state={view.mastery} />
                      <span className="ac2-hint">
                        {lesson.readingMinutes} {label(lang, "minutes")} · {lesson.quiz.length}{" "}
                        {label(lang, "questions")}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ac2-btn"
                    disabled={!unlocked}
                    onClick={() => onOpenLesson(lesson.id)}
                  >
                    {view.completed ? label(lang, "reviewLesson") : label(lang, "startLesson")}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </li>
  );
}

/** The final-exam gate, shown on the path when it is close. */
export function PathFooter({
  lang,
  completedLessons,
  totalLessons,
}: {
  lang: Lang;
  completedLessons: number;
  totalLessons: number;
}) {
  return (
    <div className="ac2-path-footer">
      <Empty>
        {completedLessons} / {totalLessons} {label(lang, "lessons")} · {label(lang, "publication")}:{" "}
        {label(lang, "reviewStatus")}
      </Empty>
    </div>
  );
}
