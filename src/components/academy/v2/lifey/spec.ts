/**
 * Lifey — character specification.
 *
 * Reconstructed from the supplied reference artwork (a young male doctor):
 * dark espresso-brown layered hair swept across the forehead, thin black
 * rectangular glasses, amber-hazel eyes, a small confident smirk, a white open
 * lab coat over a white shirt with a teal tie, a black stethoscope with a teal
 * chestpiece and a round teal badge. This file is the single record of that
 * identity: every expression below is a variation of the same face, never a
 * different character.
 *
 * A face is described by five independent channels (brows, eyes, mouth, head
 * tilt, gesture) plus gaze and optional props. The renderer reads these specs;
 * it contains no per-expression drawing code, so a new expression is data.
 */

export type LifeyExpression =
  | "neutral"
  | "attentive"
  | "happy"
  | "excited"
  | "curious"
  | "confused"
  | "thinking"
  | "surprised"
  | "proud"
  | "encouraging"
  | "concerned"
  | "focused"
  | "celebrating"
  | "disappointed"
  | "teaching"
  | "reassuring";

/** Legacy mood names remain valid; "teaching" is the explaining expression. */
export type LifeyMood = LifeyExpression;

export type LifeyState =
  | "idle"
  | "greeting"
  | "listening"
  | "explaining"
  | "thinking"
  | "encouraging"
  | "celebrating"
  | "reacting_correct"
  | "reacting_incorrect"
  | "achievement_unlocked"
  | "level_unlocked"
  | "farewell";

export const STATE_TO_EXPRESSION: Record<LifeyState, LifeyExpression> = {
  idle: "neutral",
  greeting: "happy",
  listening: "attentive",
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

export function moodForState(state: LifeyState): LifeyExpression {
  return STATE_TO_EXPRESSION[state];
}

export type BrowShape = "neutral" | "raised" | "soft" | "furrow" | "inner-up" | "one-up" | "low";

/** Open eyes carry a real eyelid; the closed arc is the happy/celebrating eye. */
export type EyeShape = "open" | "wide" | "half" | "narrow" | "happy" | "down";

export type MouthShape =
  | "smirk"
  | "smile"
  | "grin"
  | "talk"
  | "o"
  | "flat"
  | "frown"
  | "wavy"
  | "pursed"
  | "soft";

/** Straight-arm gestures that read clearly on a bust with no elbow joint. */
export type Gesture = "rest" | "wave" | "point" | "cheer" | "thumbs" | "clasp" | "hands-up" | "shrug";

export interface ExpressionSpec {
  brow: BrowShape;
  eye: EyeShape;
  mouth: MouthShape;
  /** Head rotation in degrees; positive tilts toward the viewer's right. */
  tilt: number;
  /** Torso lean in degrees. */
  lean: number;
  gesture: Gesture;
  /** Gaze offset in view-box units added to the pointer tracking. */
  look: [number, number];
  blush?: boolean;
  sparkle?: boolean;
  thought?: boolean;
  confetti?: boolean;
  heart?: boolean;
}

export const EXPRESSIONS: Record<LifeyExpression, ExpressionSpec> = {
  neutral: { brow: "neutral", eye: "open", mouth: "smirk", tilt: 0, lean: 0, gesture: "rest", look: [0, 0] },
  attentive: { brow: "raised", eye: "open", mouth: "soft", tilt: -1, lean: -0.4, gesture: "rest", look: [0, 0] },
  happy: { brow: "soft", eye: "half", mouth: "smile", tilt: -2, lean: -0.6, gesture: "wave", look: [0, 0], blush: true },
  excited: {
    brow: "raised",
    eye: "wide",
    mouth: "grin",
    tilt: 2,
    lean: 0.8,
    gesture: "cheer",
    look: [0, -0.6],
    sparkle: true,
    blush: true,
  },
  curious: { brow: "one-up", eye: "open", mouth: "soft", tilt: -5, lean: -1, gesture: "rest", look: [1.6, -0.8] },
  confused: { brow: "one-up", eye: "narrow", mouth: "wavy", tilt: -6, lean: -1.2, gesture: "shrug", look: [2, 0] },
  thinking: {
    brow: "furrow",
    eye: "narrow",
    mouth: "pursed",
    tilt: -4,
    lean: -0.8,
    gesture: "clasp",
    look: [-1.8, -1.6],
    thought: true,
  },
  surprised: { brow: "raised", eye: "wide", mouth: "o", tilt: 0, lean: 0.4, gesture: "hands-up", look: [0, -0.4] },
  proud: { brow: "soft", eye: "half", mouth: "smirk", tilt: 2, lean: 0.6, gesture: "thumbs", look: [0, 0] },
  encouraging: {
    brow: "soft",
    eye: "open",
    mouth: "smile",
    tilt: -3,
    lean: -0.8,
    gesture: "thumbs",
    look: [0, 0],
    heart: true,
    blush: true,
  },
  concerned: { brow: "inner-up", eye: "open", mouth: "frown", tilt: 3, lean: 1, gesture: "clasp", look: [0, 1.2] },
  focused: { brow: "low", eye: "narrow", mouth: "flat", tilt: 0, lean: 0, gesture: "point", look: [0, 0.6] },
  celebrating: {
    brow: "raised",
    eye: "happy",
    mouth: "grin",
    tilt: 4,
    lean: 1,
    gesture: "cheer",
    look: [0, -1],
    confetti: true,
    sparkle: true,
  },
  disappointed: { brow: "inner-up", eye: "down", mouth: "frown", tilt: 3, lean: 1.2, gesture: "rest", look: [0, 2] },
  teaching: { brow: "raised", eye: "open", mouth: "talk", tilt: 1, lean: 0.4, gesture: "point", look: [0, 0] },
  reassuring: { brow: "soft", eye: "open", mouth: "soft", tilt: -2, lean: -0.4, gesture: "clasp", look: [0, 0] },
};

/** Calm, instructional stand-ins used where a playful reaction would be wrong. */
export const CALM_EXPRESSION: Record<LifeyExpression, LifeyExpression> = {
  neutral: "neutral",
  attentive: "attentive",
  happy: "reassuring",
  excited: "teaching",
  curious: "attentive",
  confused: "concerned",
  thinking: "thinking",
  surprised: "concerned",
  proud: "reassuring",
  encouraging: "reassuring",
  concerned: "concerned",
  focused: "focused",
  celebrating: "teaching",
  disappointed: "concerned",
  teaching: "teaching",
  reassuring: "reassuring",
};

export const EXPRESSION_NAMES = Object.keys(EXPRESSIONS) as LifeyExpression[];
