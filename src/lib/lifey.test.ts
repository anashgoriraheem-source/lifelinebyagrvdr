import { describe, expect, it } from "vitest";
import { EXPRESSIONS, EXPRESSION_NAMES, moodForState, STATE_TO_EXPRESSION, type LifeyState } from "@/components/academy/v2/Lifey";
import {
  CUE_COOLDOWN_MS,
  CUE_REACTIONS,
  activeReaction,
  nextStage,
  reactionRemaining,
  resolveCue,
  type LifeyCue,
  type StageState,
} from "@/components/academy/v2/lifey/engine";

/**
 * Lifey contract: the state machine maps every behavioural state to an
 * expression, the expression library is genuinely distinct, and the cue engine
 * enforces priority, cooldown, interruption and calm tone.
 */
describe("Lifey state machine", () => {
  const states: LifeyState[] = [
    "idle", "greeting", "listening", "explaining", "thinking", "encouraging",
    "celebrating", "reacting_correct", "reacting_incorrect",
    "achievement_unlocked", "level_unlocked", "farewell",
  ];

  it("maps every state to an expression", () => {
    for (const state of states) expect(moodForState(state), state).toBeTruthy();
    expect(Object.keys(STATE_TO_EXPRESSION)).toHaveLength(states.length);
  });

  it("keeps correct/incorrect and achievement reactions distinct", () => {
    expect(moodForState("reacting_correct")).toBe("excited");
    expect(moodForState("reacting_incorrect")).toBe("encouraging");
    expect(moodForState("achievement_unlocked")).toBe("proud");
    expect(moodForState("explaining")).toBe("teaching");
    expect(moodForState("greeting")).toBe("happy");
    expect(moodForState("idle")).toBe("neutral");
  });
});

describe("Lifey expression library", () => {
  it("has sixteen expressions", () => {
    expect(EXPRESSION_NAMES).toHaveLength(16);
  });

  it("gives every expression its own face and body", () => {
    const signatures = EXPRESSION_NAMES.map((name) => {
      const spec = EXPRESSIONS[name];
      return JSON.stringify([spec.brow, spec.eye, spec.mouth, spec.tilt, spec.gesture]);
    });
    expect(new Set(signatures).size).toBe(EXPRESSION_NAMES.length);
  });

  it("does not represent an emotion by colour alone", () => {
    for (const name of EXPRESSION_NAMES) {
      const spec = EXPRESSIONS[name];
      expect(spec.mouth, name).toBeTruthy();
      expect(spec.eye, name).toBeTruthy();
      expect(spec.brow, name).toBeTruthy();
    }
  });
});

describe("Lifey cue engine", () => {
  const cues = Object.keys(CUE_REACTIONS) as LifeyCue[];
  const idle: StageState = { reaction: null, startedAt: 0 };

  it("resolves every cue to a reaction with a line where it matters", () => {
    for (const cue of cues) {
      const reaction = resolveCue(cue);
      expect(reaction.state, cue).toBeTruthy();
      expect(reaction.durationMs, cue).toBeGreaterThan(0);
      expect(reaction.priority, cue).toBeGreaterThanOrEqual(0);
    }
    expect(resolveCue("correct").line).toBeTruthy();
    expect(resolveCue("incorrect").line).toBeTruthy();
  });

  it("offers variety so repeated events do not replay one animation", () => {
    expect(CUE_REACTIONS.tap.length).toBeGreaterThan(1);
    expect(CUE_REACTIONS.correct.length).toBeGreaterThan(1);
    const first = resolveCue("tap", { index: 0 }).expression;
    const second = resolveCue("tap", { index: 1 }).expression;
    expect(first).not.toBe(second);
  });

  it("lets a milestone interrupt a smaller reaction", () => {
    const tapped = nextStage(idle, "tap", 1_000);
    const unlocked = nextStage(tapped, "level-unlock", 1_100);
    expect(unlocked.reaction?.state).toBe("level_unlocked");
  });

  it("lets a graded answer interrupt the entrance greeting", () => {
    const greeting = nextStage(idle, "enter", 1_000);
    const answered = nextStage(greeting, "incorrect", 1_300);
    expect(answered.reaction?.state).toBe("reacting_incorrect");
  });

  it("never lets a smaller reaction interrupt a milestone", () => {
    const unlocked = nextStage(idle, "level-unlock", 1_000);
    const hovered = nextStage(unlocked, "hover", 1_200);
    expect(hovered).toBe(unlocked);
    const tapped = nextStage(unlocked, "tap", 1_400);
    expect(tapped).toBe(unlocked);
  });

  it("ignores an equal-priority repeat inside the cooldown window", () => {
    const first = nextStage(idle, "correct", 1_000);
    const repeat = nextStage(first, "correct", 1_000 + CUE_COOLDOWN_MS - 1);
    expect(repeat).toBe(first);
    const later = nextStage(first, "correct", 1_000 + CUE_COOLDOWN_MS + 1);
    expect(later).not.toBe(first);
  });

  it("takes over once the previous reaction has finished", () => {
    const unlocked = nextStage(idle, "level-unlock", 1_000);
    const finished = 1_000 + (unlocked.reaction?.durationMs ?? 0) + 1;
    expect(activeReaction(unlocked, finished)).toBeNull();
    expect(reactionRemaining(unlocked, finished)).toBe(0);
    const hovered = nextStage(unlocked, "hover", finished);
    expect(hovered.reaction?.state).toBe("listening");
  });

  it("replaces playful reactions with calm instructional ones", () => {
    for (const cue of ["correct", "chapter-complete", "level-unlock", "achievement"] as LifeyCue[]) {
      const calm = resolveCue(cue, { calm: true });
      expect(["teaching", "reassuring", "focused", "concerned"], cue).toContain(calm.expression);
    }
  });

  it("keeps the duration of a reaction readable", () => {
    const state = nextStage(idle, "chapter-complete", 5_000);
    expect(activeReaction(state, 5_001)?.state).toBe("celebrating");
    expect(reactionRemaining(state, 5_001)).toBeGreaterThan(2_000);
  });
});
