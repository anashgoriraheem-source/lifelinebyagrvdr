import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  STATE_TO_EXPRESSION,
  moodForState,
  type LifeyExpression,
  type LifeyState,
} from "@/components/academy/v2/Lifey";

/**
 * Lifey contract: the state-to-expression map every screen relies on, and
 * the canonical reference asset existing at the served path. The artwork
 * itself is the supplied reference PNG, preserved unmodified.
 */
describe("Lifey state map", () => {
  const expected: Record<LifeyState, LifeyExpression> = {
    idle: "neutral",
    greeting: "happy",
    listening: "curious",
    explaining: "teaching",
    thinking: "thinking",
    encouraging: "encouraging",
    celebrating: "celebrating",
    reacting_correct: "excited",
    reacting_incorrect: "encouraging",
    achievement_unlocked: "proud",
    level_unlocked: "celebrating",
    farewell: "happy",
  };

  it("maps every behavioural state to its expression", () => {
    expect(STATE_TO_EXPRESSION).toEqual(expected);
    for (const state of Object.keys(expected) as LifeyState[]) {
      expect(moodForState(state)).toBe(expected[state]);
    }
  });

  it("serves the canonical reference asset", () => {
    expect(existsSync("public/brand/lifey-reference.png")).toBe(true);
  });
});
