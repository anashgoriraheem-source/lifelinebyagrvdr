/**
 * Lifey — the Academy companion: a young doctor reconstructed from the supplied
 * reference artwork.
 *
 * Identity (fixed everywhere; never a second variant): dark espresso-brown
 * layered hair swept across the forehead, thin black rectangular glasses,
 * amber-hazel eyes with a real eyelid, a small confident smirk, a white open
 * lab coat over a white shirt with a teal tie, a black stethoscope with a teal
 * chestpiece, a round teal badge and a pen in the pocket.
 *
 * The drawing is a layered inline SVG rig (no raster, no network, no new
 * dependency): hair back, torso, arms, neck, then a head group carrying ears,
 * face, fringe, brows, eyes with clip-path lids, glasses and mouth. Expressions
 * come from `lifey/spec.ts` (data, not per-expression drawing code); cues from
 * `lifey/engine.ts` are raised by `lifey/LifeyStage.tsx`, so any Academy screen
 * can make the same character react without duplicating animation logic.
 *
 * Idle life is CSS (blink, breath, hair sway, a slow float) plus JS gaze
 * tracking; all of it stops under `prefers-reduced-motion`. Lifey is rendered
 * only inside the Academy (learning mode) — never in Emergency Mode.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { label, type Lang } from "./ui";
import {
  EXPRESSIONS,
  STATE_TO_EXPRESSION,
  type BrowShape,
  type EyeShape,
  type Gesture,
  type LifeyExpression,
  type LifeyMood,
  type LifeyState,
  type MouthShape,
} from "./lifey/spec";
import { TAP_COOLDOWN_MS, type LifeyCue } from "./lifey/engine";
import { useLifeyStage } from "./lifey/LifeyStage";

export type { LifeyExpression, LifeyMood, LifeyState } from "./lifey/spec";
export { EXPRESSIONS, EXPRESSION_NAMES, STATE_TO_EXPRESSION, moodForState } from "./lifey/spec";

const TAP_CYCLE: LifeyExpression[] = ["excited", "curious", "happy", "surprised", "proud"];
const TAP_HOLD_MS = 2200;
const VIEW_W = 240;
const VIEW_H = 340;

interface RigIds {
  id: (name: string) => string;
  url: (name: string) => string;
}

const BROW_PATHS: Record<BrowShape, string> = {
  neutral: "M86 104 Q98 99.6 112 103",
  raised: "M86 98.6 Q98 93.4 112 97.4",
  soft: "M86 102.6 Q98 99.8 112 101.8",
  furrow: "M86 100.4 Q99 104.4 112 107",
  "inner-up": "M86 106 Q99 103 112 98.8",
  "one-up": "M86 104 Q98 99.6 112 103",
  low: "M86 108 Q98 104.4 112 108",
};

const EYE_OUTLINE =
  "M-13.6 -1.4 C-11.4 -10.2 -5.4 -14 0.6 -13.6 C7 -13.2 12 -8.4 12.6 2.4 C10.4 9.6 4.6 12.6 -1.2 12 C-7.2 11.4 -12.4 6 -13.6 -1.4 Z";

function Eye({
  ids,
  cx,
  shape,
  look,
  sparkle,
}: {
  ids: RigIds;
  cx: number;
  shape: EyeShape;
  look: { dx: number; dy: number };
  sparkle?: boolean;
}) {
  const clip = ids.id(`eye-${cx}`);
  const mirror = cx > VIEW_W / 2;
  const lid = shape === "half" ? -3.6 : shape === "narrow" ? -1.6 : shape === "down" ? -1.6 : null;
  const irisScale = shape === "wide" ? 0.9 : 1;
  const downShift = shape === "down" ? 2.4 : 0;

  return (
    <g transform={`translate(${cx} 124) scale(${mirror ? -1 : 1} 1)`}>
      <g className="la-lifey-blink">
      {shape === "happy" ? (
        <g>
          <path d="M-12 2.6 Q-0.6 -9.6 11.6 1.4" fill="none" stroke="#1b0f12" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M-12 2.6 l-2.6 -1.4" fill="none" stroke="#1b0f12" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : (
        <>
          <clipPath id={clip}>
            <path d={EYE_OUTLINE} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <path d={EYE_OUTLINE} fill="#fbf5ee" />
            <g transform={`translate(${look.dx} ${look.dy + downShift}) scale(${irisScale})`}>
              <ellipse cx="0.4" cy="0.4" rx="8.7" ry="10.6" fill={ids.url("iris")} />
              <ellipse
                cx="0.4"
                cy="0.4"
                rx="8.7"
                ry="10.6"
                fill="none"
                stroke="#3a1a12"
                strokeWidth="1.1"
                opacity="0.65"
              />
              <ellipse cx="0.4" cy="0.6" rx="3.6" ry="5.1" fill="#170b0e" />
              <circle cx="-2.6" cy="-4.2" r="2.7" fill="#fffaf3" opacity="0.95" />
              <circle cx="3.4" cy="4.4" r="1.4" fill="#fffaf3" opacity="0.55" />
              {sparkle ? (
                <path
                  d="M-6 -8 l1.3 3.3 3.3 1.3 -3.3 1.3 -1.3 3.3 -1.3 -3.3 -3.3 -1.3 3.3 -1.3z"
                  fill="#fff3d6"
                  opacity="0.9"
                />
              ) : null}
            </g>
            {lid !== null ? <rect x="-15" y="-21" width="30" height={21 + lid} fill={ids.url("skin")} /> : null}
            {lid !== null ? (
              <path
                d={`M-13.8 ${lid - 0.4} Q-0.6 ${lid - 2.8} 12.8 ${lid + 1.2}`}
                fill="none"
                stroke="#1b0f12"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ) : null}
          </g>
          <path d={EYE_OUTLINE} fill="none" stroke="#1b0f12" strokeWidth="1.5" opacity="0.55" />
          <path
            d="M-14 -1.6 C-11.6 -10.6 -5.4 -14.4 0.6 -14 C7 -13.6 12.2 -8.6 12.9 2.4"
            fill="none"
            stroke="#1b0f12"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          <path d="M-14 -1.6 l-2.4 -1.6" fill="none" stroke="#1b0f12" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M-10 9.4 Q-0.6 12.6 8.4 10"
            fill="none"
            stroke="#b57d66"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            d="M-11.5 -16.2 Q-0.6 -19.6 10 -16.6"
            fill="none"
            stroke="#a8735a"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.45"
          />
        </>
      )}
      </g>
    </g>
  );
}

function Brow({ shape, mirrored }: { shape: BrowShape; mirrored?: boolean }) {
  return (
    <g transform={mirrored ? `translate(${VIEW_W} 0) scale(-1 1)` : undefined}>
      <path d={BROW_PATHS[shape]} fill="none" stroke="#241416" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function Mouth({ shape }: { shape: MouthShape }) {
  switch (shape) {
    case "smile":
      return (
        <g>
          <path d="M110 158 Q121 169.6 133 157" fill="none" stroke="#8a3a44" strokeWidth="2.7" strokeLinecap="round" />
          <path d="M115 165.4 Q122 168.4 129 164.4" fill="none" stroke="#c98a86" strokeWidth="1.3" opacity="0.45" strokeLinecap="round" />
        </g>
      );
    case "grin":
      return (
        <g>
          <path d="M108 157 Q121 177 135 155.4 Q121 165 108 157 Z" fill="#5d1f27" />
          <path d="M112 165.4 Q121 172.6 131 164.4" fill="#b8545c" />
          <path d="M111 158.6 Q121 163.4 132 157.6" fill="none" stroke="#fff6ea" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case "talk":
      return (
        <g>
          <path d="M111 157.4 Q121 171 132 156.6 Q121 163 111 157.4 Z" fill="#5d1f27" />
          <path d="M114 158.8 Q121 162 129 158.2" fill="none" stroke="#fff6ea" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case "o":
      return <ellipse cx="121" cy="162" rx="4.4" ry="5.6" fill="#5d1f27" stroke="#8a3a44" strokeWidth="1.4" />;
    case "flat":
      return <path d="M112 161.4 H130" fill="none" stroke="#8a3a44" strokeWidth="2.4" strokeLinecap="round" />;
    case "frown":
      return <path d="M111 165 Q121 156 131 165" fill="none" stroke="#8a3a44" strokeWidth="2.5" strokeLinecap="round" />;
    case "wavy":
      return (
        <path
          d="M110 161 q4 -3.6 8 0 q4 3.6 8 0"
          fill="none"
          stroke="#8a3a44"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      );
    case "pursed":
      return (
        <g>
          <path d="M115 160.8 q6 -3.4 11.5 0" fill="none" stroke="#8a3a44" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M116.5 164 q5.5 2 10 0" fill="none" stroke="#c98a86" strokeWidth="1.4" opacity="0.5" strokeLinecap="round" />
        </g>
      );
    case "soft":
      return <path d="M113 160.4 Q121 165.6 129 159.4" fill="none" stroke="#8a3a44" strokeWidth="2.3" strokeLinecap="round" />;
    default:
      return (
        <g>
          <path d="M110 159.6 Q121 167.2 133 155.6" fill="none" stroke="#8a3a44" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M114 165.6 Q122 168.6 130 164.6" fill="none" stroke="#c98a86" strokeWidth="1.3" opacity="0.45" strokeLinecap="round" />
        </g>
      );
  }
}

function Arm({ ids, side, gesture }: { ids: RigIds; side: "l" | "r"; gesture: Gesture }) {
  const left = side === "l";
  const shoulderX = left ? 88 : 152;
  const sleeve = left ? "M88 224 C76 244 70 268 68 290" : "M152 224 C164 244 170 268 172 290";
  const handX = left ? 67 : 173;
  const handY = 301;

  return (
    <g className={`la-lifey-arm la-lifey-arm-${side}`} data-arm={side}>
      <path d={sleeve} fill="none" stroke="#241318" strokeWidth="31" strokeLinecap="round" opacity="0.3" />
      <path d={sleeve} fill="none" stroke={ids.url("coat")} strokeWidth="27" strokeLinecap="round" />
      <path d={sleeve} fill="none" stroke="#cbb695" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      <path
        d={left ? "M73 286 q7 4 15 1" : "M167 286 q-7 4 -15 1"}
        fill="none"
        stroke="#c9b393"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <ellipse cx={handX} cy={handY} rx="8.6" ry="10.6" fill={ids.url("skin")} stroke="#241318" strokeWidth="1.7" />
      <path
        d={left ? `M${handX - 5} ${handY + 1} q5 4 10 0` : `M${handX - 5} ${handY + 1} q5 4 10 0`}
        fill="none"
        stroke="#c08a6c"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.8"
      />
      {gesture === "thumbs" && side === "r" ? (
        <path
          d={`M${handX + 5} ${handY - 4} q5 -4 3.6 -10 q-5 1 -7.4 6`}
          fill={ids.url("skin")}
          stroke="#241318"
          strokeWidth="1.6"
        />
      ) : null}
      <circle cx={shoulderX} cy={226} r="1.6" fill="#cbb695" opacity="0.5" />
    </g>
  );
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
  /** Follow a cue raised on the surrounding Academy stage. Default true. */
  reactive?: boolean;
  onTapReact?: (expression: LifeyExpression) => void;
}

export function Lifey({
  mood = "happy",
  state,
  size = 160,
  className,
  title,
  interactive = false,
  reactive = true,
  onTapReact,
}: LifeyProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const ids: RigIds = {
    id: (name) => `lifey-${name}-${uid}`,
    url: (name) => `url(#lifey-${name}-${uid})`,
  };

  const stage = useLifeyStage();
  const stageReaction = reactive ? stage?.reaction ?? null : null;

  const baseExpression: LifeyExpression = state ? STATE_TO_EXPRESSION[state] : mood;
  const [tapExpression, setTapExpression] = useState<LifeyExpression | null>(null);
  const [gaze, setGaze] = useState({ dx: 0, dy: 0 });
  const cooldownRef = useRef(0);
  const tapIndexRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);

  const expression = tapExpression ?? stageReaction?.expression ?? baseExpression;
  const spec = EXPRESSIONS[expression];
  const resolvedState = tapExpression ? undefined : stageReaction?.state ?? state;

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
    const dx = Math.max(-2.8, Math.min(2.8, relativeX * 5.6));
    const dy = Math.max(-1.9, Math.min(1.9, relativeY * 3.8));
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

  const handleHover = () => {
    if (!interactive || !stage) return;
    const cue: LifeyCue = "hover";
    stage.emit(cue);
  };

  const look = {
    dx: Math.max(-3.4, Math.min(3.4, spec.look[0] + gaze.dx)),
    dy: Math.max(-2.6, Math.min(2.6, spec.look[1] + gaze.dy)),
  };

  const leftBrow: BrowShape = spec.brow === "one-up" ? "neutral" : spec.brow;
  const rightBrow: BrowShape = spec.brow === "one-up" ? "raised" : spec.brow;

  const svg = (
    <svg
      className={`la-lifey${interactive ? "" : className ? ` ${className}` : ""}`}
      data-mood={expression}
      data-state={resolvedState ?? undefined}
      data-gesture={spec.gesture}
      data-cue={stageReaction?.state ?? undefined}
      width={size}
      height={Math.round((size * VIEW_H) / VIEW_W)}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role={title && !interactive ? "img" : undefined}
      aria-label={title}
      aria-hidden={title || interactive ? undefined : true}
      focusable="false"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setGaze({ dx: 0, dy: 0 })}
    >
      <defs>
        <linearGradient id={ids.id("coat")} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f6efe4" />
          <stop offset="100%" stopColor="#d9cab4" />
        </linearGradient>
        <linearGradient id={ids.id("skin")} x1="28%" y1="0%" x2="72%" y2="100%">
          <stop offset="0%" stopColor="#f9dfc6" />
          <stop offset="58%" stopColor="#f0c9a6" />
          <stop offset="100%" stopColor="#d9a077" />
        </linearGradient>
        <linearGradient id={ids.id("hair")} x1="20%" y1="0%" x2="82%" y2="100%">
          <stop offset="0%" stopColor="#432c28" />
          <stop offset="42%" stopColor="#2a1918" />
          <stop offset="100%" stopColor="#140c0d" />
        </linearGradient>
        <linearGradient id={ids.id("iris")} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8c976" />
          <stop offset="46%" stopColor="#dc8f42" />
          <stop offset="100%" stopColor="#8c3f1e" />
        </linearGradient>
        <linearGradient id={ids.id("tie")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3a9aa6" />
          <stop offset="55%" stopColor="#176675" />
          <stop offset="100%" stopColor="#0b3a45" />
        </linearGradient>
        <linearGradient id={ids.id("teal")} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#5cc2b6" />
          <stop offset="55%" stopColor="#237f7c" />
          <stop offset="100%" stopColor="#0f4c4e" />
        </linearGradient>
        <linearGradient id={ids.id("gold")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbe3ad" />
          <stop offset="55%" stopColor="#d9a441" />
          <stop offset="100%" stopColor="#9b6f34" />
        </linearGradient>
        <radialGradient id={ids.id("glow")}>
          <stop offset="0%" stopColor="#d9a441" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#b91f35" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#b91f35" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="120" cy="150" r="112" fill={ids.url("glow")} className="la-lifey-halo" />
      <ellipse cx="120" cy="332" rx="62" ry="7" fill="#050203" opacity="0.45" />

      <g className="la-lifey-bob">
        <g className="la-lifey-lean" style={{ "--lifey-lean": `${spec.lean}deg` } as CSSProperties}>
          {/* hair behind the head */}
          <path
            className="la-lifey-hair-back"
            d="M120 26 C82 26 58 50 56 88 C55 106 58 124 64 140 L76 160 L84 140 C72 120 70 96 76 78 C86 58 102 50 120 50 C138 50 154 58 164 78 C170 96 168 120 156 140 L164 160 L176 140 C182 124 185 106 184 88 C182 50 158 26 120 26 Z"
            fill={ids.url("hair")}
            stroke="#120a0b"
            strokeWidth="2"
          />
          <path d="M92 148 L98 166 L104 152 Z" fill={ids.url("hair")} stroke="#120a0b" strokeWidth="1.4" />
          <path d="M138 150 L144 166 L148 148 Z" fill={ids.url("hair")} stroke="#120a0b" strokeWidth="1.4" />

          {/* coat back mass */}
          <path
            className="la-lifey-cape"
            d="M120 196 C100 196 84 200 70 208 C56 216 50 228 47 244 L40 330 L200 330 L193 244 C190 228 184 216 170 208 C156 200 140 196 120 196 Z"
            fill={ids.url("coat")}
            stroke="#241318"
            strokeWidth="2.2"
            opacity="0.95"
          />

          <g className="la-lifey-breath">
            {/* torso: open coat over a white shirt */}
            <path
              d="M120 198 C106 198 94 201 82 207 C67 215 58 227 54 243 L45 330 L195 330 L186 243 C182 227 173 215 158 207 C146 201 134 198 120 198 Z"
              fill={ids.url("coat")}
              stroke="#241318"
              strokeWidth="2.4"
            />
            {/* shirt panel */}
            <path d="M100 197 L120 216 L140 197 L146 254 L94 254 Z" fill="#fdfaf4" stroke="#d6c6ab" strokeWidth="1.4" />
            {/* shirt collar wings */}
            <path d="M104 196 L120 214 L108 224 L96 200 Z" fill="#ffffff" stroke="#d6c6ab" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M136 196 L120 214 L132 224 L144 200 Z" fill="#ffffff" stroke="#d6c6ab" strokeWidth="1.5" strokeLinejoin="round" />
            {/* tie */}
            <path d="M114.5 210 L125.5 210 L127.5 218 L120 223 L112.5 218 Z" fill={ids.url("tie")} stroke="#0b2f38" strokeWidth="1.2" />
            <path d="M114 219 L126 219 L130 262 L120 275 L110 262 Z" fill={ids.url("tie")} stroke="#0b2f38" strokeWidth="1.4" />
            <path d="M117 224 L121 224 L123 258 L120 266 L117 258 Z" fill="#63c2c4" opacity="0.35" />
            {/* lapels */}
            <path d="M98 198 L120 252 L88 248 L74 216 Z" fill="#fffdf8" stroke="#d6c6ab" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M142 198 L120 252 L152 248 L166 216 Z" fill="#fffdf8" stroke="#d6c6ab" strokeWidth="1.8" strokeLinejoin="round" />
            {/* coat front edges and folds */}
            <path d="M88 248 C84 274 83 304 84 330" fill="none" stroke="#cbb695" strokeWidth="1.7" strokeLinecap="round" opacity="0.9" />
            <path d="M152 248 C156 274 157 304 156 330" fill="none" stroke="#cbb695" strokeWidth="1.7" strokeLinecap="round" opacity="0.9" />
            <path d="M70 262 C64 284 62 308 63 330" fill="none" stroke="#cbb695" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
            <path d="M170 262 C176 284 178 308 177 330" fill="none" stroke="#cbb695" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
            <path d="M120 282 C118 300 118 316 120 330" fill="none" stroke="#d3c1a4" strokeWidth="2" strokeLinecap="round" />
            {/* stethoscope: earpieces, black tube, teal chestpiece */}
            <g className="la-lifey-steth">
              <path d="M104 195 L100 206" stroke="#1d1a1c" strokeWidth="3" strokeLinecap="round" />
              <path d="M136 195 L140 206" stroke="#1d1a1c" strokeWidth="3" strokeLinecap="round" />
              <circle cx="104" cy="194" r="2.6" fill="#1d1a1c" />
              <circle cx="136" cy="194" r="2.6" fill="#1d1a1c" />
              <path d="M100 206 C90 224 88 244 96 258" fill="none" stroke="#1d1a1c" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M140 206 C150 224 152 246 144 262" fill="none" stroke="#1d1a1c" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M96 258 C104 268 132 270 144 262" fill="none" stroke="#1d1a1c" strokeWidth="3" strokeLinecap="round" />
              <circle cx="99" cy="272" r="9" fill={ids.url("teal")} stroke="#241318" strokeWidth="1.9" />
              <circle cx="99" cy="272" r="4" fill="#d8efe8" opacity="0.85" />
              <path d="M96 262 L98 264" stroke="#1d1a1c" strokeWidth="3" strokeLinecap="round" />
            </g>
            {/* round teal badge */}
            <g>
              <circle cx="152" cy="228" r="8.4" fill={ids.url("teal")} stroke="#d9b46a" strokeWidth="1.7" />
              <path d="M152 224 v8 M148 228 h8" stroke="#eaf7f4" strokeWidth="1.7" strokeLinecap="round" />
            </g>
            {/* pocket with pen */}
            <rect x="60" y="286" width="34" height="26" rx="7" fill="#fffdf7" stroke="#cfbda0" strokeWidth="1.7" />
            <path d="M70 286 v-10" stroke={ids.url("gold")} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="70" cy="274" r="2.4" fill="#b91f35" stroke="#241318" strokeWidth="1.1" />
          </g>

          {/* neck and chin shadow */}
          <path d="M104 160 L104 196 Q120 205 136 196 L136 160 Z" fill="#e8bb97" stroke="#241318" strokeWidth="1.7" />
          <path d="M104 166 C110 174 130 174 136 166 L136 176 C130 182 110 182 104 176 Z" fill="#c98a64" opacity="0.5" />

          <Arm ids={ids} side="l" gesture={spec.gesture} />
          <Arm ids={ids} side="r" gesture={spec.gesture} />

          {/* head */}
          <g className="la-lifey-head-tilt" style={{ "--lifey-tilt": `${spec.tilt}deg` } as CSSProperties}>
          <g className="la-lifey-head" transform={`translate(${look.dx * 0.4} ${look.dy * 0.25})`}>
            {/* ears */}
            <path d="M82 116 C76 112 71 117 72 124 C73 131 78 136 83 136 Z" fill={ids.url("skin")} stroke="#241318" strokeWidth="1.6" />
            <path d="M158 116 C164 112 169 117 168 124 C167 131 162 136 157 136 Z" fill={ids.url("skin")} stroke="#241318" strokeWidth="1.6" />
            {/* face */}
            <path
              d="M120 58 C101 58 86 69 82 88 C79 101 78 112 79 124 C80 140 88 156 100 166 C106 171 113 174 120 174 C127 174 134 171 140 166 C152 156 160 140 161 124 C162 112 161 101 158 88 C154 69 139 58 120 58 Z"
              fill={ids.url("skin")}
              stroke="#241318"
              strokeWidth="2.1"
            />
            {/* jaw + cheek shading */}
            <path
              d="M84 128 C88 148 102 164 120 168 C138 164 152 148 156 128 C150 148 138 158 120 161 C102 158 90 148 84 128 Z"
              fill="#c98f70"
              opacity="0.2"
            />
            {spec.blush ? (
              <>
                <ellipse cx="90" cy="146" rx="7" ry="3.2" fill="#d97583" opacity="0.28" />
                <ellipse cx="152" cy="146" rx="7" ry="3.2" fill="#d97583" opacity="0.28" />
              </>
            ) : null}
            {/* fringe, layered */}
            <g className="la-lifey-hair">
              <path
                d="M133 49 C120 43 104 46 92 56 C82 64 75 77 73 92 C80 76 92 66 106 61 C96 71 90 84 88 98 C100 78 114 67 130 63 C124 57 128 52 133 49 Z"
                fill={ids.url("hair")}
                stroke="#120a0b"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M136 51 C148 47 159 55 165 68 C169 78 170 90 168 101 C163 84 155 71 143 65 C150 75 154 86 154 97 C147 80 139 68 131 62 C134 58 136 54 136 51 Z"
                fill={ids.url("hair")}
                stroke="#120a0b"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M118 44 C110 52 106 62 106 70 C112 58 120 50 128 46 C124 44 120 43 118 44 Z"
                fill={ids.url("hair")}
                stroke="#120a0b"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M126 46 C120 58 116 72 116 84 C122 70 128 60 134 52 Z"
                fill={ids.url("hair")}
                stroke="#120a0b"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M74 92 C68 108 68 126 72 142 C77 126 78 108 80 94 Z"
                fill={ids.url("hair")}
                stroke="#120a0b"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M168 92 C174 108 174 126 170 142 C165 126 164 108 162 94 Z"
                fill={ids.url("hair")}
                stroke="#120a0b"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M92 60 C84 70 78 82 76 94" fill="none" stroke="#6a4638" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
              <path d="M120 48 C112 58 106 70 104 82" fill="none" stroke="#6a4638" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
              <path d="M146 58 C154 68 158 80 159 92" fill="none" stroke="#6a4638" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
            </g>
            {/* brows */}
            <Brow shape={leftBrow} />
            <Brow shape={rightBrow} mirrored />
            {/* eyes */}
            <Eye ids={ids} cx={100} shape={spec.eye} look={look} sparkle={spec.sparkle} />
            <Eye ids={ids} cx={140} shape={spec.eye} look={look} sparkle={spec.sparkle} />
            {/* glasses */}
            <g className="la-lifey-glasses">
              <rect x="84" y="109.5" width="34" height="27" rx="8" fill="#ffffff" fillOpacity="0.05" stroke="#241318" strokeWidth="2.2" />
              <rect x="124" y="109.5" width="34" height="27" rx="8" fill="#ffffff" fillOpacity="0.05" stroke="#241318" strokeWidth="2.2" />
              <path d="M118 116.5 Q121 114.2 124 116.5" fill="none" stroke="#241318" strokeWidth="2.1" strokeLinecap="round" />
              <path d="M84 116 L77 113.4" fill="none" stroke="#241318" strokeWidth="2" strokeLinecap="round" />
              <path d="M158 116 L165 113.4" fill="none" stroke="#241318" strokeWidth="2" strokeLinecap="round" />
              <path d="M88.5 114.6 L99 112.8" fill="none" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
              <path d="M128.5 114.6 L139 112.8" fill="none" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
            </g>
            {/* nose */}
            <path d="M123.4 133 C122.6 139 121.2 143.6 119.6 146.4 Q122.8 148.8 126.2 147" fill="none" stroke="#b07b62" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="119" cy="149.4" rx="2.6" ry="1.2" fill="#c98f70" opacity="0.35" />
            {/* mouth */}
            <Mouth shape={spec.mouth} />
          </g>
          </g>

          {spec.thought ? (
            <g className="la-lifey-thought" fill={ids.url("gold")} stroke="#241318" strokeWidth="1.4">
              <circle cx="60" cy="82" r="3.2" />
              <circle cx="50" cy="66" r="4.6" />
              <circle cx="38" cy="48" r="6.2" />
            </g>
          ) : null}
          {spec.sparkle ? (
            <g className="la-lifey-sparkles" fill={ids.url("gold")} stroke="#241318" strokeWidth="1.1">
              <path d="M204 60 l3.2 8.4 8.4 3.2 -8.4 3.2 -3.2 8.4 -3.2 -8.4 -8.4 -3.2 8.4 -3.2z" />
              <path d="M36 62 l2.6 6.8 6.8 2.6 -6.8 2.6 -2.6 6.8 -2.6 -6.8 -6.8 -2.6 6.8 -2.6z" opacity="0.9" />
            </g>
          ) : null}
          {spec.confetti ? (
            <g className="la-lifey-confetti" strokeLinecap="round" strokeWidth="3">
              <path d="M40 100 l6 10" stroke="#e04456" />
              <path d="M200 108 l-5 9" stroke="#5cc2b6" />
              <path d="M64 34 l-4 8" stroke="#f0c36a" />
              <path d="M184 40 l5 8" stroke="#e04456" />
            </g>
          ) : null}
          {spec.heart ? (
            <g className="la-lifey-prop la-lifey-heart" fill="#b91f35" stroke="#241318" strokeWidth="1.6">
              <path d="M200 78 c-3-5 -11-3 -11 4 0 6 8 11 11 15 3-4 11-9 11-15 0-7-8-9-11-4z" />
            </g>
          ) : null}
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
      onPointerEnter={handleHover}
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
export function LifeySay({
  lang,
  text,
  mood = "happy",
  state,
  size = 132,
  title,
  action,
  className,
  interactive = false,
}: LifeySayProps) {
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
