import { describe, expect, it } from "vitest";
import { moodForState, STATE_TO_EXPRESSION, type LifeyState } from "@/components/academy/v2/Lifey";

/**
 * Lifey animation-state architecture contract: every behavioural state maps
 * to a distinct, named expression, and the legacy moods remain valid.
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
