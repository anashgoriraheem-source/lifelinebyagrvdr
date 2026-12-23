import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { label, type Lang } from "./ui";

/**
 * Lifey — the Academy companion.
 *
 * Canonical character asset: `/brand/lifey-reference.png` — the exact
 * reference character supplied for this project (young doctor, tousled dark
 * hair, glasses, white coat, teal tie, stethoscope, arms crossed),
 * preserved unmodified. Identity is never redrawn: this component renders
 * that raster and animates it as a whole (breathing scale, gentle bob,
 * head tilt per expression, pointer gaze drift, tap reactions), so the
 * face, proportions and outfit stay pixel-identical in every state.
 *
 * The public API is unchanged from the previous SVG reconstruction:
 *  - expressions (neutral, happy, excited, curious, confused, thinking,
 *    surprised, proud, encouraging, concerned, focused, celebrating,
 *    disappointed, teaching) now select whole-character motion (tilt,
 *    bounce, nod) plus small decorative overlays instead of redrawn
 *    brows/eyes/mouth — the character himself is never altered;
 *  - states (idle, greeting, listening, explaining, thinking, encouraging,
 *    celebrating, reacting_correct, reacting_incorrect,
 *    achievement_unlocked, level_unlocked, farewell) map to expressions;
 *  - taps cycle contextual reactions with a cooldown and always return to
 *    the base expression.
 * All motion is disabled under `prefers-reduced-motion`. Lifey is rendered
 * only inside the Academy (learning mode) — never in Emergency Mode.
 */

export type LifeyExpression =
  | "neutral"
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
  | "teaching";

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

export function moodForState(state: LifeyState): LifeyExpression {
  return STATE_TO_EXPRESSION[state];
}

interface LifeyProps {
  mood?: LifeyMood;
  /** Behavioural state; wins over `mood` when both are supplied. */
  state?: LifeyState;
  size?: number;
  className?: string;
  /** Decorative by default; the speech bubble carries the words. */
  title?: string;
  /** Make Lifey a button: taps cycle contextual reactions (with cooldown). */
  interactive?: boolean;
  onTapReact?: (expression: LifeyExpression) => void;
}

const TAP_CYCLE: LifeyExpression[] = ["excited", "curious", "happy", "surprised", "proud"];
const TAP_COOLDOWN_MS = 1200;
const TAP_HOLD_MS = 2200;

/** Whole-character motion per expression. The artwork itself never changes. */
function motionFor(expression: LifeyExpression): { tiltDeg: number; liftPx: number; anim: string } {
  switch (expression) {
    case "thinking":
      return { tiltDeg: -3, liftPx: 0, anim: "lifey-think" };
    case "curious":
      return { tiltDeg: -4, liftPx: 0, anim: "lifey-bob" };
    case "confused":
      return { tiltDeg: -5, liftPx: 0, anim: "lifey-bob" };
    case "concerned":
    case "disappointed":
      return { tiltDeg: 2, liftPx: 1, anim: "lifey-still" };
    case "proud":
      return { tiltDeg: 0, liftPx: -2, anim: "lifey-bob" };
    case "celebrating":
    case "excited":
      return { tiltDeg: 0, liftPx: 0, anim: "lifey-celebrate" };
    case "surprised":
      return { tiltDeg: 0, liftPx: -1, anim: "lifey-surprised" };
    case "encouraging":
      return { tiltDeg: 0, liftPx: 0, anim: "lifey-nod" };
    case "focused":
      return { tiltDeg: 0, liftPx: 0, anim: "lifey-still" };
    case "teaching":
      return { tiltDeg: -1.5, liftPx: 0, anim: "lifey-nod" };
    default:
      return { tiltDeg: 0, liftPx: 0, anim: "lifey-bob" };
  }
}

export function Lifey({
  mood = "happy",
  state,
  size = 160,
  className,
  title,
  interactive = false,
  onTapReact,
}: LifeyProps) {
  const baseExpression: LifeyExpression = state ? STATE_TO_EXPRESSION[state] : mood;
  const [tapExpression, setTapExpression] = useState<LifeyExpression | null>(null);
  const [gaze, setGaze] = useState({ dx: 0, dy: 0 });
  const cooldownRef = useRef(0);
  const tapIndexRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);

  const expression = tapExpression ?? baseExpression;
  const motion = motionFor(expression);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
    const scale = size / 160;
    const dx = Math.max(-3 * scale, Math.min(3 * scale, relativeX * 6 * scale));
    const dy = Math.max(-2 * scale, Math.min(2 * scale, relativeY * 4 * scale));
    setGaze((previous) =>
      Math.abs(previous.dx - dx) < 0.2 && Math.abs(previous.dy - dy) < 0.2 ? previous : { dx, dy },
    );
  };

  const handleTap = () => {
    const now = Date.now();
    if (now - cooldownRef.current < TAP_COOLDOWN_MS) return;
    cooldownRef.current = now;
    const next = TAP_CYCLE[tapIndexRef.current % TAP_CYCLE.length];
    tapIndexRef.current += 1;
    setTapExpression(next);
    onTapReact?.(next);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setTapExpression(null), TAP_HOLD_MS);
  };

  const gazeStyle = {
    "--lifey-gx": `${gaze.dx.toFixed(1)}px`,
    "--lifey-gy": `${gaze.dy.toFixed(1)}px`,
    "--lifey-tilt": `${motion.tiltDeg}deg`,
    "--lifey-lift": `${motion.liftPx}px`,
  } as CSSProperties;

  const figure = (
    <span
      className="lifey-figure"
      data-expression={expression}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setGaze({ dx: 0, dy: 0 })}
    >
      <span className={`lifey-motion lifey-motion--${motion.anim}`} style={gazeStyle}>
        <img
          className="lifey-img"
          src="/brand/lifey-reference.png"
          alt={title ?? ""}
          width={size}
          height={size}
          draggable={false}
        />
      </span>
      {expression === "thinking" && (
        <span className="lifey-thought" aria-hidden="true">
          <i /><i /><i />
        </span>
      )}
      {(expression === "celebrating" || expression === "excited") && (
        <span className="lifey-sparkles" aria-hidden="true">
          <span>✦</span>
          <span>✦</span>
          <span>✦</span>
        </span>
      )}
      {expression === "encouraging" && (
        <span className="lifey-heart" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="M12 21s-7.5-4.7-10-9C.4 8.9 2.4 5 6 5c2.2 0 3.6 1.2 6 3.6C14.4 6.2 15.8 5 18 5c3.6 0 5.6 3.9 4 7-2.5 4.3-10 9-10 9z" fill="#e0247a" stroke="#33141c" strokeWidth="1.4" />
          </svg>
        </span>
      )}
    </span>
  );

  if (!interactive) {
    return (
      <span
        className={`la-lifey lifey-root${className ? ` ${className}` : ""}`}
        data-mood={expression}
        data-state={state ?? undefined}
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        {figure}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={`la-lifey-tap lifey-root${className ? ` ${className}` : ""}`}
      data-mood={expression}
      data-state={state ?? undefined}
      aria-label={title ?? "Lifey"}
      onClick={handleTap}
    >
      {figure}
    </button>
  );
}

interface LifeySayProps {
  lang: Lang;
  text: string;
  mood?: LifeyMood;
  state?: LifeyState;
  size?: number;
  title?: string;
  action?: ReactNode;
  className?: string;
  interactive?: boolean;
}

/** Companion plus speech bubble. The bubble is the accessible content. */
export function LifeySay({ lang, text, mood = "happy", state, size = 132, title, action, className, interactive = false }: LifeySayProps) {
  return (
    <div className={`la-lifey-say${className ? ` ${className}` : ""}`}>
      <Lifey mood={mood} state={state} size={size} interactive={interactive} />
      <div className="la-bubble">
        <span className="la-bubble-name">
          {label(lang, "lifeyName")}
          {title ? ` · ${title}` : ""}
        </span>
        <p>{text}</p>
        {action}
      </div>
    </div>
  );
}
