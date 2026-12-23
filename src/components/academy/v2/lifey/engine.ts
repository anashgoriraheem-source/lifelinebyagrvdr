/**
 * Lifey — animation state engine (pure, no React, no DOM).
 *
 * Every learning event is a cue. A cue resolves to one reaction: a behavioural
 * state, an expression, a gesture, a priority, a duration and (for milestone
 * events) one line of context-aware dialogue. The controller rules below are
 * what stop two animations fighting:
 *
 *  - a lower-priority cue never interrupts a running higher-priority one;
 *  - an equal-priority cue inside the cooldown window is ignored, so a burst
 *    of events cannot restart the same animation over and over;
 *  - the character returns to its base expression when the reaction's time is
 *    up, and a longer, more important reaction extends that window.
 *
 * `calm` mode is used for emergency-preparedness surfaces: playful reactions
 * are replaced by instructional ones through `CALM_EXPRESSION`, and the
 * dialogue is swapped for a calm line. Nothing here touches Emergency Mode.
 */
import { CALM_EXPRESSION, EXPRESSIONS, STATE_TO_EXPRESSION, type Gesture, type LifeyExpression, type LifeyState } from "./spec";

export type LifeyCue =
  | "enter"
  | "return"
  | "leave"
  | "lesson-start"
  | "correct"
  | "incorrect"
  | "chapter-complete"
  | "level-unlock"
  | "achievement"
  | "streak"
  | "hard-topic"
  | "tap"
  | "hover";

export interface Bi {
  en: string;
  hi: string;
}

export interface LifeyReaction {
  state: LifeyState;
  expression: LifeyExpression;
  gesture: Gesture;
  /** 0 hover … 6 milestone. Higher wins. */
  priority: number;
  durationMs: number;
  line?: Bi;
}

export interface StageState {
  reaction: LifeyReaction | null;
  startedAt: number;
  cue?: LifeyCue;
}

export const CUE_COOLDOWN_MS = 900;
export const TAP_COOLDOWN_MS = 1400;

const reaction = (
  state: LifeyState,
  priority: number,
  durationMs: number,
  line?: Bi,
  expression?: LifeyExpression,
  gesture?: Gesture,
): LifeyReaction => {
  const resolved = expression ?? STATE_TO_EXPRESSION[state];
  return {
    state,
    expression: resolved,
    gesture: gesture ?? EXPRESSIONS[resolved].gesture,
    priority,
    durationMs,
    line,
  };
};

/**
 * Each cue owns one or more reactions. More than one is the variety the
 * character needs: repeated interactions must not replay the same answer.
 */
export const CUE_REACTIONS: Record<LifeyCue, LifeyReaction[]> = {
  enter: [
    reaction("greeting", 3, 3600, {
      en: "Welcome to the Academy. I'll keep your place while you learn.",
      hi: "अकादमी में स्वागत है। सीखते समय मैं आपकी जगह सँभालूँगा।",
    }),
  ],
  return: [
    reaction("greeting", 3, 4200, {
      en: "Good to see you again. A short lesson is still progress.",
      hi: "फिर मिले — अच्छा लगा। छोटा पाठ भी प्रगति है।",
    }),
  ],
  leave: [
    reaction("farewell", 3, 3200, {
      en: "Go carefully. I'll keep your place in the path.",
      hi: "ध्यान से जाइए। पथ में आपकी जगह सुरक्षित रहेगी।",
    }),
  ],
  "lesson-start": [
    reaction("explaining", 3, 3600, {
      en: "We'll take this chapter slowly — read the danger signs twice.",
      hi: "यह अध्याय धीरे-धीरे पढ़ेंगे — खतरे के संकेत दो बार देखें।",
    }),
  ],
  correct: [
    reaction("reacting_correct", 4, 2600, {
      en: "Exactly right. That is how the reasoning works.",
      hi: "बिलकुल सही। तर्क ऐसे ही बनता है।",
    }),
    reaction("reacting_correct", 4, 2600, {
      en: "Correct — hold on to that.",
      hi: "सही — इसे याद रखें।",
    }),
    reaction("celebrating", 4, 2400, {
      en: "That one landed. Keep going.",
      hi: "यह सही लगा। आगे बढ़ें।",
    }),
  ],
  incorrect: [
    reaction("reacting_incorrect", 4, 3200, {
      en: "Not quite. The explanation is where the learning is.",
      hi: "सही नहीं। सीख व्याख्या में ही है।",
    }),
    reaction("reacting_incorrect", 4, 3200, {
      en: "A miss is a clue. Read it once more with me.",
      hi: "गलती एक सुराग है। मेरे साथ एक बार फिर पढ़ें।",
    }),
  ],
  "chapter-complete": [
    reaction("celebrating", 5, 4200, {
      en: "Chapter complete. That knowledge stays with you.",
      hi: "अध्याय पूरा। यह ज्ञान आपके साथ रहेगा।",
    }),
  ],
  "level-unlock": [
    reaction("level_unlocked", 6, 4400, {
      en: "New level unlocked. The next set is ready when you are.",
      hi: "नया स्तर खुल गया। अगला हिस्सा तैयार है।",
    }),
  ],
  achievement: [
    reaction("achievement_unlocked", 6, 4200, {
      en: "A new badge — earned through practice, not luck.",
      hi: "नया बैज — अभ्यास से मिला, संयोग से नहीं।",
    }),
  ],
  streak: [
    reaction("celebrating", 4, 3600, {
      en: "Your streak is holding. Small, steady steps.",
      hi: "आपकी लय बनी हुई है। छोटे, नियमित कदम।",
    }),
  ],
  "hard-topic": [
    reaction("thinking", 3, 4200, {
      en: "This topic is heavy. We'll stay slow and precise.",
      hi: "यह विषय भारी है। धीरे और सटीक रहेंगे।",
    }),
  ],
  tap: [
    reaction("reacting_correct", 1, 2200),
    reaction("thinking", 1, 2200),
    reaction("encouraging", 1, 2200),
    reaction("listening", 1, 2000, undefined, "surprised", "hands-up"),
    reaction("achievement_unlocked", 1, 2200),
  ],
  hover: [reaction("listening", 0, 1400)],
};

/** A calm, instructional variant of a reaction (emergency-preparedness tone). */
export function calmReaction(base: LifeyReaction): LifeyReaction {
  const expression = CALM_EXPRESSION[base.expression];
  const line =
    base.state === "reacting_correct" || base.state === "celebrating" || base.state === "level_unlocked"
      ? {
          en: "Noted. In an emergency the order of steps matters more than speed.",
          hi: "ठीक है। आपात स्थिति में गति से ज़्यादा क्रम मायने रखता है।",
        }
      : base.state === "reacting_incorrect"
        ? {
            en: "Let's be precise here — read the step again before moving on.",
            hi: "यहाँ सटीकता ज़रूरी है — आगे बढ़ने से पहले चरण फिर पढ़ें।",
          }
        : base.line;
  return {
    ...base,
    expression,
    gesture: EXPRESSIONS[expression].gesture,
    line,
  };
}

export interface ResolveOptions {
  calm?: boolean;
  /** Rotating index so repeated cues produce different reactions. */
  index?: number;
}

export function resolveCue(cue: LifeyCue, options: ResolveOptions = {}): LifeyReaction {
  const variants = CUE_REACTIONS[cue];
  const base = variants[Math.abs(options.index ?? 0) % variants.length];
  return options.calm ? calmReaction(base) : base;
}

/**
 * The controller rule. Returns the previous state object itself when the cue
 * must be ignored, so callers can skip a re-render on a no-op.
 */
export function nextStage(previous: StageState, cue: LifeyCue, now: number, options: ResolveOptions = {}): StageState {
  const next = resolveCue(cue, options);
  const current = previous.reaction;
  if (current) {
    const age = now - previous.startedAt;
    const running = age >= 0 && age < current.durationMs;
    if (running) {
      if (next.priority < current.priority) return previous;
      if (next.priority === current.priority && age < CUE_COOLDOWN_MS) return previous;
    }
  }
  return { reaction: next, startedAt: now, cue };
}

/** The reaction still playing at `now`, or null once it has finished. */
export function activeReaction(state: StageState, now: number): LifeyReaction | null {
  if (!state.reaction) return null;
  return now - state.startedAt < state.reaction.durationMs ? state.reaction : null;
}

/** Milliseconds until the current reaction ends (0 when nothing runs). */
export function reactionRemaining(state: StageState, now: number): number {
  if (!state.reaction) return 0;
  return Math.max(0, state.reaction.durationMs - (now - state.startedAt));
}
