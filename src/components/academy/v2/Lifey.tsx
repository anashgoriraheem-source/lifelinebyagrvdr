import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { label, type Lang } from "./ui";

/**
 * Lifey — the Academy companion: an anime-inspired young doctor.
 *
 * Reconstructed from the reference composites (design/reference/): tousled
 * dark hair with layered strands, amber eyes, white open coat over a black
 * shirt with crimson tie, stethoscope and red-cross badge. Drawn as layered
 * inline SVG (no raster, no network) at bust proportions so every screen
 * shows the same character.
 *
 * Animation is a small state machine, not per-screen hacks:
 *  - expressions (neutral, happy, excited, curious, confused, thinking,
 *    surprised, proud, encouraging, concerned, focused, celebrating,
 *    disappointed, teaching) change brows, eyes, mouth, head tilt, arms and
 *    props together;
 *  - states (idle, greeting, listening, explaining, thinking, encouraging,
 *    celebrating, reacting_correct, reacting_incorrect,
 *    achievement_unlocked, level_unlocked, farewell) map to expressions;
 *  - idle life comes from CSS (blink, breathing, hair sway, bob) plus JS eye
 *    gaze tracking; taps cycle contextual reactions with a cooldown and
 *    always return to the base expression.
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

const INK = "#33141c";
const TAP_CYCLE: LifeyExpression[] = ["excited", "curious", "happy", "surprised", "proud"];
const TAP_COOLDOWN_MS = 1200;
const TAP_HOLD_MS = 2200;

type ArmPose = "wave" | "down" | "pointer" | "thinkChin" | "bothUp" | "thumbs" | "chest" | "handsUp" | "clasped" | "droop";

const ARM_POSES: Record<ArmPose, { left: [string, number, number]; right: [string, number, number] }> = {
  wave: { left: ["M66 168 C56 182 54 196 58 208", 59, 210], right: ["M134 168 C148 154 158 138 162 122", 164, 115] },
  down: { left: ["M66 168 C58 184 56 202 60 218", 61, 220], right: ["M134 168 C142 184 144 202 140 218", 139, 220] },
  pointer: { left: ["M66 168 C56 178 58 190 72 192", 76, 192], right: ["M134 168 C150 172 160 180 168 182", 172, 182] },
  thinkChin: { left: ["M66 168 C56 182 60 198 76 198", 80, 196], right: ["M134 168 C146 174 148 160 134 144", 131, 141] },
  bothUp: { left: ["M66 168 C52 154 42 138 40 122", 40, 115], right: ["M134 168 C148 154 158 138 160 122", 160, 115] },
  thumbs: { left: ["M66 168 C56 180 62 194 80 194", 84, 193], right: ["M134 168 C146 170 152 162 153 150", 153, 144] },
  chest: { left: ["M66 168 C60 178 72 186 88 184", 91, 183], right: ["M134 168 C142 184 144 202 140 218", 139, 220] },
  handsUp: { left: ["M66 168 C54 160 46 148 44 134", 44, 128], right: ["M134 168 C146 160 154 148 156 134", 156, 128] },
  clasped: { left: ["M66 168 C58 180 60 192 76 196", 80, 195], right: ["M134 168 C126 180 116 184 104 182", 101, 181] },
  droop: { left: ["M66 168 C56 186 54 206 58 224", 59, 226], right: ["M134 168 C144 186 146 206 142 224", 141, 226] },
};

function armPoseFor(expression: LifeyExpression): ArmPose {
  switch (expression) {
    case "happy": return "wave";
    case "teaching": return "pointer";
    case "thinking": return "thinkChin";
    case "celebrating":
    case "excited": return "bothUp";
    case "encouraging": return "thumbs";
    case "proud": return "chest";
    case "surprised": return "handsUp";
    case "concerned": return "clasped";
    case "focused": return "pointer";
    case "disappointed": return "droop";
    default: return "down";
  }
}

function headTiltFor(expression: LifeyExpression): string | undefined {
  switch (expression) {
    case "thinking": return "rotate(-4 100 120)";
    case "curious": return "rotate(-5 100 120)";
    case "confused": return "rotate(-6 100 120)";
    case "concerned":
    case "disappointed": return "rotate(2.5 100 120)";
    case "proud": return "translate(0 -1.5)";
    default: return undefined;
  }
}

function baseLookFor(expression: LifeyExpression): { dx: number; dy: number } {
  switch (expression) {
    case "thinking": return { dx: 2.4, dy: -2 };
    case "concerned": return { dx: 0, dy: 1.4 };
    case "curious": return { dx: 1.4, dy: -1 };
    case "focused": return { dx: 0, dy: 0.6 };
    default: return { dx: 0, dy: 0 };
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
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `lifey-${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;

  const baseExpression: LifeyExpression = state ? STATE_TO_EXPRESSION[state] : mood;
  const [tapExpression, setTapExpression] = useState<LifeyExpression | null>(null);
  const [gaze, setGaze] = useState({ dx: 0, dy: 0 });
  const cooldownRef = useRef(0);
  const tapIndexRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);
  const svgRef = useRef<SVGSVGElement>(null);

  const expression = tapExpression ?? baseExpression;

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
    const dx = Math.max(-2.6, Math.min(2.6, relativeX * 5.2));
    const dy = Math.max(-1.8, Math.min(1.8, relativeY * 3.6));
    setGaze((previous) =>
      Math.abs(previous.dx - dx) < 0.15 && Math.abs(previous.dy - dy) < 0.15 ? previous : { dx, dy },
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

  const look = (() => {
    const base = baseLookFor(expression);
    return {
      dx: Math.max(-3, Math.min(3, base.dx + gaze.dx)),
      dy: Math.max(-2.4, Math.min(2.4, base.dy + gaze.dy)),
    };
  })();

  const pose = armPoseFor(expression);
  const brows = (() => {
    const kind = expression;
    const pair = (leftD: string, rightD: string) => (
      <>
        <path d={leftD} className="la-lifey-brow" />
        <path d={rightD} className="la-lifey-brow" />
      </>
    );
    switch (kind) {
      case "thinking":
      case "focused":
        return pair("M74 74q8-3 15 0", "M112 73q7-2 14 1");
      case "concerned":
      case "disappointed":
        return pair("M74 72q8 4 15-1", "M112 71q7 4 14-1");
      case "confused":
        return pair("M74 71q8 3 15-1", "M112 74q7-3 14 0");
      case "surprised":
        return pair("M74 70q8-6 15-3", "M112 67q7-4 14 2");
      case "proud":
        return pair("M74 75q8-2 15 2", "M112 75q7-3 14-1");
      case "celebrating":
      case "excited":
        return pair("M74 71q8-6 15-2", "M112 69q7-5 14 0");
      case "curious":
        return pair("M74 71q8-5 15-1", "M112 72q7-4 14-1");
      default:
        return pair("M74 74q8-4 15-1", "M112 73q7-3 14 0");
    }
  })();

  const eyeVariant: "open" | "arcs" | "dots" | "narrow" =
    expression === "celebrating" || expression === "excited" || expression === "happy"
      ? expression === "happy"
        ? "open"
        : "arcs"
      : expression === "surprised"
        ? "dots"
        : expression === "focused" || expression === "thinking"
          ? "narrow"
          : "open";

  const eyes =
    eyeVariant === "arcs" ? (
      <>
        <path d="M74 92q9-11 18 0" className="la-lifey-eye-line" />
        <path d="M109 92q9-11 18 0" className="la-lifey-eye-line" />
      </>
    ) : (
      <g className="la-lifey-blink">
        {[83, 117].map((cx) => (
          <g key={cx} transform={eyeVariant === "narrow" ? `translate(0 90) scale(1 0.74) translate(0 -90)` : undefined}>
            {/* sclera */}
            <path
              d={`M${cx - 10} 90 C${cx - 9.4} 78 ${cx + 9.4} 78 ${cx + 10} 90 C${cx + 8} 101 ${cx - 8} 101 ${cx - 10} 90 Z`}
              fill="#fffaf2"
            />
            <g transform={`translate(${look.dx} ${look.dy})`}>
              <ellipse cx={cx} cy="90.4" rx={eyeVariant === "dots" ? 4.6 : 6.4} ry={eyeVariant === "dots" ? 5.2 : 7.6} fill={url("iris")} />
              <ellipse cx={cx} cy="91" rx="2.9" ry="4" fill="#241016" />
              <circle cx={cx - 2.3} cy="86.8" r="2.1" fill="#fffaf2" />
              <circle cx={cx + 2.5} cy="93.6" r="1.05" fill="#fffaf2" opacity="0.85" />
            </g>
            {/* upper lash line (thick) + lower lid + lid fold */}
            <path
              d={`M${cx - 10.8} 90 C${cx - 9.4} 77.2 ${cx + 9.4} 77.2 ${cx + 10.8} 90`}
              fill="none"
              stroke="#241016"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d={`M${cx - 7} 99.4 Q${cx} 102.4 ${cx + 7} 99.4`} fill="none" stroke="#8a5a4a" strokeWidth="1.3" strokeLinecap="round" opacity="0.75" />
            <path d={`M${cx - 9} 80.4 Q${cx} 76.4 ${cx + 8} 80`} fill="none" stroke="#a97a68" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
          </g>
        ))}
        {(expression === "thinking" || expression === "focused") && (
          <>
            <path d="M76 100q4-1 7 0" className="la-lifey-cheek-line" />
            <path d="M117 100q4-1 7 0" className="la-lifey-cheek-line" />
          </>
        )}
      </g>
    );

  const mouth = (() => {
    switch (expression) {
      case "celebrating":
      case "excited":
        return (
          <>
            <path d="M89 106 Q100 120 111 106 Q100 112 89 106 Z" fill="#8a2a34" />
            <path d="M92 108.5 Q100 115 108 108.5" fill="none" stroke="#fff5e6" strokeWidth="2.4" strokeLinecap="round" />
          </>
        );
      case "surprised":
        return <ellipse cx="100" cy="110" rx="4.4" ry="5.2" fill="#7a2a32" stroke={INK} strokeWidth="1.4" />;
      case "teaching":
        return (
          <>
            <path d="M90 107 Q100 116 110 106" fill="none" stroke="#7a2a32" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M95 112.5 Q100 116 105 112.5" fill="none" stroke="#c46a6c" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case "thinking":
        return <ellipse cx="103" cy="110" rx="3.6" ry="3" fill="none" stroke="#7a2a32" strokeWidth="2.2" />;
      case "confused":
        return <path d="M89 110 q3.5-3 7 0 q3.5 3 7 0 q3.5-3 7 0" fill="none" stroke="#7a2a32" strokeWidth="2.2" strokeLinecap="round" />;
      case "concerned":
        return <path d="M93 111 Q100 108 107 111" fill="none" stroke="#7a2a32" strokeWidth="2.4" strokeLinecap="round" />;
      case "disappointed":
        return <path d="M92 112 Q100 107 108 112" fill="none" stroke="#7a2a32" strokeWidth="2.4" strokeLinecap="round" />;
      case "proud":
        return <path d="M93 108 Q101 113 110 106" fill="none" stroke="#7a2a32" strokeWidth="2.5" strokeLinecap="round" />;
      case "curious":
        return <path d="M91 108 Q100 114 109 107" fill="none" stroke="#7a2a32" strokeWidth="2.4" strokeLinecap="round" />;
      case "focused":
        return <path d="M93 110 H107" stroke="#7a2a32" strokeWidth="2.4" strokeLinecap="round" />;
      case "encouraging":
        return (
          <>
            <path d="M89 106 Q100 117 111 106" fill="none" stroke="#7a2a32" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M96 112.5 Q100 115.5 104 112.5" fill="none" stroke="#c46a6c" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case "happy":
        return <path d="M90 107 Q100 116 110 107" fill="none" stroke="#7a2a32" strokeWidth="2.6" strokeLinecap="round" />;
      default:
        return <path d="M93 109 Q100 112 107 109" fill="none" stroke="#7a2a32" strokeWidth="2.2" strokeLinecap="round" />;
    }
  })();

  const arm = (side: "left" | "right") => {
    const isLeft = side === "left";
    const [d, hx, hy] = ARM_POSES[pose][side];
    return (
      <g className={`la-lifey-arm la-lifey-arm-${side}`}>
        <path d={d} fill="none" stroke={INK} strokeWidth="19" strokeLinecap="round" opacity="0.28" />
        <path d={d} fill="none" stroke={url("coat")} strokeWidth="14.5" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r="7.2" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
        {pose === "wave" && !isLeft && (
          <path d={`M${hx - 4} ${hy - 4} l-2 -6 M${hx} ${hy - 6} l0 -7 M${hx + 4} ${hy - 4} l3 -6`} stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />
        )}
        {pose === "thumbs" && !isLeft && (
          <path d={`M${hx + 5} ${hy - 6} q4 -3 3 -8 q-4 1 -6 5`} fill={url("skin")} stroke={INK} strokeWidth="1.7" />
        )}
      </g>
    );
  };

  const svg = (
    <svg
      ref={svgRef}
      className={`la-lifey${interactive ? "" : className ? ` ${className}` : ""}`}
      data-mood={expression}
      data-state={state ?? undefined}
      width={size}
      height={Math.round(size * 1.36)}
      viewBox="0 0 200 272"
      role={title && !interactive ? "img" : undefined}
      aria-label={title}
      aria-hidden={title || interactive ? undefined : true}
      focusable="false"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setGaze({ dx: 0, dy: 0 })}
    >
      <defs>
        <linearGradient id={id("coat")} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="58%" stopColor="#f3e7d4" />
          <stop offset="100%" stopColor="#d5c1a3" />
        </linearGradient>
        <linearGradient id={id("skin")} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#fbe3cb" />
          <stop offset="62%" stopColor="#f2cda9" />
          <stop offset="100%" stopColor="#dfa97f" />
        </linearGradient>
        <linearGradient id={id("hair")} x1="18%" y1="0%" x2="82%" y2="100%">
          <stop offset="0%" stopColor="#4a2230" />
          <stop offset="45%" stopColor="#2b121e" />
          <stop offset="100%" stopColor="#170a12" />
        </linearGradient>
        <linearGradient id={id("iris")} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f9b84e" />
          <stop offset="48%" stopColor="#e07830" />
          <stop offset="100%" stopColor="#9c3d1e" />
        </linearGradient>
        <linearGradient id={id("crimson")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e04456" />
          <stop offset="55%" stopColor="#b91f35" />
          <stop offset="100%" stopColor="#5e1220" />
        </linearGradient>
        <linearGradient id={id("gold")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbe3ad" />
          <stop offset="55%" stopColor="#d9a441" />
          <stop offset="100%" stopColor="#9b6f34" />
        </linearGradient>
        <radialGradient id={id("glow")}>
          <stop offset="0%" stopColor="#d9a441" stopOpacity="0.5" />
          <stop offset="55%" stopColor="#b91f35" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#b91f35" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="130" r="94" fill={url("glow")} className="la-lifey-halo" />
      <ellipse cx="100" cy="262" rx="54" ry="8" fill="#050203" opacity="0.55" />

      <g className="la-lifey-bob">
        {/* coat back mass */}
        <path
          className="la-lifey-cape"
          d="M64 158 C54 190 48 224 46 256 C66 264 84 264 100 258 C116 264 134 264 154 256 C152 224 146 190 136 158 Z"
          fill={url("coat")}
          stroke={INK}
          strokeWidth="2.2"
          opacity="0.94"
        />

        <g className="la-lifey-breath">
          {/* torso: open coat over black shirt */}
          <path
            d="M68 148 C60 176 58 214 62 252 C78 260 90 257 100 252 C110 257 122 260 138 252 C142 214 140 176 132 148 C120 138 80 138 68 148 Z"
            fill={url("coat")}
            stroke={INK}
            strokeWidth="2.4"
          />
          {/* black inner shirt */}
          <path d="M84 144 L100 196 L116 144 C108 140 92 140 84 144 Z" fill="#21131c" stroke={INK} strokeWidth="1.6" />
          {/* crimson tie */}
          <path d="M95 150 H105 L107 196 L100 208 L93 196 Z" fill={url("crimson")} stroke={INK} strokeWidth="1.6" />
          <path d="M95 150 L100 144 L105 150 Z" fill="#8e1a2b" stroke={INK} strokeWidth="1.4" />
          {/* lapels */}
          <path d="M86 142 L100 196 L80 192 L70 156 Z" fill="#fffaf0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M114 142 L100 196 L120 192 L130 156 Z" fill="#fffaf0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          {/* coat folds */}
          <path d="M78 170 C74 196 74 226 78 248" fill="none" stroke="#c9b393" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          <path d="M122 170 C126 196 126 226 122 248" fill="none" stroke="#c9b393" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          <path d="M100 212 C99 226 99 240 100 252" fill="none" stroke="#c2ab8b" strokeWidth="2" strokeLinecap="round" />
          {/* buttons */}
          <circle cx="108" cy="220" r="2.6" fill={url("gold")} stroke={INK} strokeWidth="1.2" />
          <circle cx="108" cy="234" r="2.6" fill={url("gold")} stroke={INK} strokeWidth="1.2" />
          {/* pocket with pen */}
          <rect x="70" y="210" width="24" height="20" rx="5" fill="#fffbf2" stroke="#c0a98a" strokeWidth="1.8" />
          <path d="M80 210 v-9" stroke={url("gold")} strokeWidth="3" strokeLinecap="round" />
          <circle cx="80" cy="200" r="2.6" fill="#e04456" stroke={INK} strokeWidth="1.2" />
          {/* red-cross badge, viewer-right chest */}
          <g>
            <rect x="118" y="164" width="20" height="15" rx="4" fill="#fffbf2" stroke={INK} strokeWidth="1.6" />
            <rect x="125.6" y="167" width="4.8" height="9" rx="1.2" fill="#b91f35" />
            <rect x="123" y="169.6" width="10" height="4.8" rx="1.2" fill="#b91f35" />
          </g>
          {/* stethoscope: earpieces, tube, chestpiece */}
          <path d="M84 146 C76 166 82 190 98 198" fill="none" stroke="#c9a24e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M116 146 C128 158 132 176 126 194" fill="none" stroke="#c9a24e" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="125" cy="199" r="6.6" fill={url("gold")} stroke={INK} strokeWidth="1.8" />
          <circle cx="125" cy="199" r="2.7" fill="#3a161d" />
          <circle cx="85" cy="145" r="2.4" fill="#3a161d" />
          <circle cx="115" cy="145" r="2.4" fill="#3a161d" />
        </g>

        {/* neck with chin shadow */}
        <rect x="90" y="118" width="20" height="28" rx="8" fill="#e8bb97" stroke={INK} strokeWidth="1.8" />
        <path d="M90 124 C96 130 104 130 110 124 L110 132 C104 136 96 136 90 132 Z" fill="#c98a64" opacity="0.65" />

        {arm("left")}
        {arm("right")}

        {expression === "thinking" && (
          <g className="la-lifey-thought" fill={url("gold")} stroke={INK} strokeWidth="1.6">
            <circle cx="160" cy="62" r="3.4" />
            <circle cx="172" cy="48" r="4.8" />
            <circle cx="186" cy="32" r="6.4" />
          </g>
        )}
        {expression === "teaching" && (
          <g className="la-lifey-prop la-lifey-book">
            <path d="M26 176 C36 171 47 171 55 177 L55 202 C47 196 36 196 26 201 Z" fill="#f5e6cd" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M55 177 C63 171 74 171 84 176 L84 201 C74 196 63 196 55 202 Z" fill="#fffaf2" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M55 177 V202" stroke={INK} strokeWidth="2" />
            <path d="M34 183 C40 181 45 181 50 184 M34 190 C40 188 45 188 50 190 M61 184 C66 181 72 181 78 183 M61 190 C66 188 72 188 78 190" fill="none" stroke="#9b7a66" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}
        {(expression === "celebrating" || expression === "excited") && (
          <>
            <g className="la-lifey-sparkles" fill={url("gold")} stroke={INK} strokeWidth="1.2">
              <path d="M28 40 l3.6 9 9 3.6 -9 3.6 -3.6 9 -3.6 -9 -9 -3.6 9 -3.6z" />
              <path d="M168 88 l2.8 7 7 2.8 -7 2.8 -2.8 7 -2.8 -7 -7 -2.8 7 -2.8z" opacity="0.9" />
              <circle cx="148" cy="26" r="3.2" opacity="0.85" />
            </g>
            <g className="la-lifey-confetti" strokeLinecap="round" strokeWidth="3">
              <path d="M34 104 l6 10" stroke="#e04456" />
              <path d="M164 126 l-5 9" stroke="#8ed3ff" />
              <path d="M56 28 l-4 8" stroke="#f0c36a" />
            </g>
          </>
        )}
        {expression === "encouraging" && (
          <g className="la-lifey-prop la-lifey-heart" fill={url("crimson")} stroke={INK} strokeWidth="1.6">
            <path d="M168 72 c-3-5 -11-3 -11 4 0 6 8 11 11 15 3-4 11-9 11-15 0-7-8-9-11-4z" />
          </g>
        )}
        {expression === "concerned" && (
          <g className="la-lifey-prop">
            <path d="M150 58 c-4 6 -7 11 -7 15 0 5 3 8 7 8 s7-3 7-8 c0-4-3-9-7-15z" fill="#9fd4f0" stroke={INK} strokeWidth="1.6" opacity="0.9" />
            <path d="M152 70 c2 0 3 2 3 4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}

        {/* head */}
        <g className="la-lifey-head" transform={headTiltFor(expression)}>
          {/* back hair mass */}
          <path
            d="M58 88 C50 44 74 22 100 22 C126 22 150 44 142 88 C147 104 142 120 134 128 L66 128 C58 120 53 104 58 88 Z"
            fill={url("hair")}
            stroke={INK}
            strokeWidth="2.2"
          />
          {/* ears */}
          <circle cx="63" cy="94" r="6.2" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
          <circle cx="137" cy="94" r="6.2" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
          {/* face: narrower jaw, defined chin */}
          <path
            d="M66 72 C66 48 82 38 100 38 C118 38 134 48 134 72 L133 94 C132 110 118 122 100 124 C82 122 68 110 67 94 Z"
            fill={url("skin")}
            stroke={INK}
            strokeWidth="2.2"
          />
          <path d="M70 104 C77 116 88 121 100 121 C112 121 123 116 130 104 C122 113 112 118 100 118 C88 118 78 113 70 104 Z" fill="#c98f70" opacity="0.26" />
          <ellipse cx="77" cy="102" rx="5.6" ry="3" fill="#d97583" opacity="0.3" />
          <ellipse cx="123" cy="102" rx="5.6" ry="3" fill="#d97583" opacity="0.3" />
          {/* front hair: layered tousled fringe + side locks */}
          <g className="la-lifey-hair">
            <path
              d="M62 84 C58 48 76 24 101 23 C126 24 142 50 138 86 C133 70 126 61 118 60 C116 50 108 45 99 49 C90 44 80 51 77 61 C70 65 64 74 62 84 Z M62 84 C60 100 63 116 69 126 L76 118 C72 106 71 94 72 84 Z M138 86 C140 102 137 118 131 128 L124 120 C128 108 129 96 128 86 Z"
              fill={url("hair")}
              stroke={INK}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* strand highlights */}
            <path d="M84 38 C78 48 76 58 77 66" fill="none" stroke="#7a3a48" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
            <path d="M112 34 C118 44 120 54 118 62" fill="none" stroke="#7a3a48" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            <path d="M96 30 C100 38 100 46 97 53" fill="none" stroke="#5a2734" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
            {/* ahoge */}
            <path d="M104 22 C108 12 118 10 124 15" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            {/* gold hairpin */}
            <path d="M122 44 l7 5 -2 7" fill="none" stroke={url("gold")} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {brows}
          {eyes}
          {/* nose */}
          <path d="M100 98 l-1.8 5.4 h3" fill="none" stroke="#b97a60" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {mouth}
        </g>
      </g>
    </svg>
  );

  if (!interactive) return svg;

  return (
    <button
      type="button"
      className={`la-lifey-tap${className ? ` ${className}` : ""}`}
      aria-label={title ?? "Lifey"}
      onClick={handleTap}
    >
      {svg}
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
