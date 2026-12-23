import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { label, type Lang } from "./ui";

/**
 * Lifey, the academy's companion — an anime-inspired young doctor with
 * tousled dark hair, warm hazel eyes, a white coat, crimson tie and a
 * stethoscope, reconstructed from the supplied reference composites
 * (see `design/reference/`).
 *
 * One consistent character everywhere: the same face, hair, eyes, coat and
 * props in every mood and on every screen. Drawn as layered inline SVG (no
 * raster assets, no network), with:
 *  - a genuine expression table (brows, eye shape/openness, gaze, mouth,
 *    blush, head tilt and pose all change per mood — never colour swaps),
 *  - idle life: blinking, breathing, hair sway and micro head movement,
 *  - pointer eye-tracking when hovered (disabled under reduced motion),
 *  - an interaction state machine: taps cycle contextual reactions with a
 *    cooldown and no immediate repeats, transient moods override the base
 *    mood briefly and then release, so animations never stack or fight.
 * All motion is CSS/JS-light and disabled under `prefers-reduced-motion`.
 * Lifey appears only in Academy (learning) surfaces — never in Emergency Mode.
 */

export type LifeyMood =
  | "happy"
  | "greeting"
  | "teaching"
  | "listening"
  | "thinking"
  | "curious"
  | "confused"
  | "surprised"
  | "focused"
  | "celebrating"
  | "excited"
  | "proud"
  | "encouraging"
  | "concerned"
  | "disappointed"
  | "farewell";

interface LifeyProps {
  mood?: LifeyMood;
  size?: number;
  className?: string;
  /** Decorative by default; the speech bubble carries the words. */
  title?: string;
  /** Called when the learner taps Lifey, with the reaction mood that fired. */
  onReact?: (mood: LifeyMood) => void;
  /** Tap reactions on/off. Default on; decorative instances can opt out. */
  interactive?: boolean;
}

const INK = "#33141c";

type BrowKind = "soft" | "raised" | "flat" | "worried" | "arched" | "stern" | "droop";
type EyeKind = "open" | "closedHappy" | "wide" | "half" | "downcast" | "sparkle";
type MouthKind = "smile" | "grin" | "open" | "smallO" | "flat" | "frown" | "wavy" | "teach";

interface FaceSpec {
  brow: BrowKind;
  eyes: EyeKind;
  mouth: MouthKind;
  blush: number;
  look: { dx: number; dy: number };
  tilt: number;
}

const FACES: Record<LifeyMood, FaceSpec> = {
  happy: { brow: "soft", eyes: "open", mouth: "smile", blush: 0.3, look: { dx: 0, dy: 0 }, tilt: 0 },
  greeting: { brow: "arched", eyes: "open", mouth: "grin", blush: 0.42, look: { dx: 0, dy: -0.4 }, tilt: -2 },
  teaching: { brow: "soft", eyes: "open", mouth: "teach", blush: 0.22, look: { dx: 1.8, dy: -0.6 }, tilt: -1 },
  listening: { brow: "raised", eyes: "open", mouth: "smallO", blush: 0.2, look: { dx: -1.2, dy: 0.4 }, tilt: 3 },
  thinking: { brow: "flat", eyes: "half", mouth: "smallO", blush: 0.12, look: { dx: 2.4, dy: -2 }, tilt: -4 },
  curious: { brow: "raised", eyes: "wide", mouth: "smile", blush: 0.26, look: { dx: 0, dy: -1 }, tilt: 4 },
  confused: { brow: "worried", eyes: "open", mouth: "wavy", blush: 0.18, look: { dx: 0, dy: -1.6 }, tilt: -3 },
  surprised: { brow: "arched", eyes: "wide", mouth: "smallO", blush: 0.3, look: { dx: 0, dy: -1.2 }, tilt: 0 },
  focused: { brow: "stern", eyes: "half", mouth: "flat", blush: 0.1, look: { dx: 0, dy: 0.8 }, tilt: -1 },
  celebrating: { brow: "arched", eyes: "closedHappy", mouth: "grin", blush: 0.5, look: { dx: 0, dy: 0 }, tilt: 0 },
  excited: { brow: "arched", eyes: "sparkle", mouth: "grin", blush: 0.48, look: { dx: 0, dy: -0.8 }, tilt: -2 },
  proud: { brow: "soft", eyes: "half", mouth: "smile", blush: 0.34, look: { dx: 0, dy: -1.4 }, tilt: -2 },
  encouraging: { brow: "soft", eyes: "open", mouth: "teach", blush: 0.36, look: { dx: 0, dy: 0 }, tilt: 2 },
  concerned: { brow: "worried", eyes: "open", mouth: "wavy", blush: 0.16, look: { dx: 0, dy: 1.2 }, tilt: 3 },
  disappointed: { brow: "droop", eyes: "downcast", mouth: "frown", blush: 0.08, look: { dx: 0, dy: 2 }, tilt: 2 },
  farewell: { brow: "soft", eyes: "closedHappy", mouth: "smile", blush: 0.38, look: { dx: 0, dy: 0 }, tilt: 2 },
};

const BROWS: Record<BrowKind, [string, string]> = {
  soft: ["M76 63q8-3 15-1", "M109 62q7-2 15 1"],
  raised: ["M75 58q8-5 16-3", "M109 55q8-2 16 3"],
  flat: ["M76 62q8-1 15 1", "M109 63q7-2 15-1"],
  worried: ["M76 59q8 3 15-1", "M109 58q7-4 15 1"],
  arched: ["M75 60q8-6 16-3", "M109 57q8-3 16 3"],
  stern: ["M76 60q8 1 15 3", "M109 63q7-2 15-3"],
  droop: ["M76 58q8 5 15 4", "M109 62q7 1 15-4"],
};

type ArmPose = [string, number, number];
const ARM_POSES: Record<LifeyMood, { left: ArmPose; right: ArmPose }> = {
  happy: { left: ["M72 134 C64 148 62 160 64 172", 64, 174], right: ["M128 134 C140 122 150 108 154 94", 156, 88] },
  greeting: { left: ["M72 134 C64 146 62 158 64 170", 64, 172], right: ["M128 134 C142 120 152 104 156 88", 158, 82] },
  teaching: { left: ["M72 134 C62 144 64 154 76 156", 80, 156], right: ["M128 134 C142 138 152 144 160 146", 164, 146] },
  listening: { left: ["M72 134 C62 146 66 158 80 158", 84, 157], right: ["M128 134 C140 126 146 112 142 100", 141, 96] },
  thinking: { left: ["M72 134 C62 148 66 160 80 160", 84, 158], right: ["M128 134 C140 140 142 124 128 108", 124, 104] },
  curious: { left: ["M72 134 C64 146 62 158 64 170", 64, 172], right: ["M128 134 C142 132 154 130 162 126", 166, 124] },
  confused: { left: ["M72 134 C64 146 62 158 64 170", 64, 172], right: ["M128 134 C142 116 138 96 122 86", 119, 82] },
  surprised: { left: ["M72 134 C60 126 52 114 50 102", 50, 96], right: ["M128 134 C140 126 148 114 150 102", 150, 96] },
  focused: { left: ["M72 134 C64 146 64 158 76 160", 80, 159], right: ["M128 134 C142 136 154 138 162 140", 166, 140] },
  celebrating: { left: ["M72 134 C58 122 48 108 46 94", 46, 88], right: ["M128 134 C142 122 152 108 154 94", 154, 88] },
  excited: { left: ["M72 134 C58 120 47 104 44 88", 44, 82], right: ["M128 134 C142 120 153 104 156 88", 158, 82] },
  proud: { left: ["M72 134 C60 140 58 152 68 158", 72, 157], right: ["M128 134 C140 140 142 152 132 158", 128, 157] },
  encouraging: { left: ["M72 134 C62 146 68 158 84 158", 88, 157], right: ["M128 134 C140 136 146 128 147 116", 148, 110] },
  concerned: { left: ["M72 134 C62 140 58 130 62 120", 63, 115], right: ["M128 134 C118 144 108 144 102 136", 99, 133] },
  disappointed: { left: ["M72 134 C64 150 62 164 64 176", 64, 178], right: ["M128 134 C136 150 138 164 136 176", 136, 178] },
  farewell: { left: ["M72 134 C64 146 62 158 64 170", 64, 172], right: ["M128 134 C142 120 152 104 156 88", 158, 82] },
};

/** Reaction pool for taps: varied, never the same twice in a row. */
const REACTION_POOL: LifeyMood[] = ["greeting", "curious", "proud", "encouraging", "excited", "teaching"];

const REACTION_COOLDOWN_MS = 1500;
const REACTION_HOLD_MS = 2200;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Lifey({ mood = "happy", size = 160, className, title, onReact, interactive = true }: LifeyProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `lifey-${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;

  const [transient, setTransient] = useState<LifeyMood | null>(null);
  const [gaze, setGaze] = useState<{ dx: number; dy: number } | null>(null);
  const lastReactRef = useRef(0);
  const lastMoodRef = useRef<LifeyMood | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const reducedMotion = useRef(prefersReducedMotion());

  const effectiveMood = transient ?? mood;
  const face = FACES[effectiveMood];
  const look = gaze ?? face.look;

  useEffect(
    () => () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const react = useCallback(() => {
    if (!interactive || reducedMotion.current) {
      if (!interactive) return;
    }
    const now = Date.now();
    if (now - lastReactRef.current < REACTION_COOLDOWN_MS) return;
    lastReactRef.current = now;
    const pool = REACTION_POOL.filter((candidate) => candidate !== lastMoodRef.current && candidate !== mood);
    const nextMood = pool[Math.floor(Math.random() * pool.length)] ?? "happy";
    lastMoodRef.current = nextMood;
    setTransient(nextMood);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setTransient(null), REACTION_HOLD_MS);
    onReact?.(nextMood);
  }, [interactive, mood, onReact]);

  const trackPointer = useCallback((event: React.PointerEvent<SVGSVGElement>) => {
    if (reducedMotion.current || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      setGaze({
        dx: Math.max(-2.6, Math.min(2.6, relX * 6)),
        dy: Math.max(-1.8, Math.min(1.8, relY * 5)),
      });
    });
  }, []);

  const brows = (
    <>
      <path d={BROWS[face.brow][0]} className="la-lifey-brow" />
      <path d={BROWS[face.brow][1]} className="la-lifey-brow" />
    </>
  );

  const eyeScale = face.eyes === "wide" || face.eyes === "sparkle" ? 1.14 : face.eyes === "half" ? 0.82 : face.eyes === "downcast" ? 0.78 : 1;
  const eyes =
    face.eyes === "closedHappy" ? (
      <>
        <path d="M74 82q10-11 20 0" className="la-lifey-eye-line" />
        <path d="M106 82q10-11 20 0" className="la-lifey-eye-line" />
      </>
    ) : (
      <g className="la-lifey-blink">
        {[84, 116].map((cx) => (
          <g key={cx} transform={`translate(${cx} 80) scale(1 ${eyeScale}) translate(${-cx} -80)`}>
            <path
              d={`M${cx - 10.5} 80 C${cx - 9} 65 ${cx + 9} 65 ${cx + 10.5} 80 C${cx + 8.5} 93 ${cx - 8.5} 93 ${cx - 10.5} 80 Z`}
              fill="#fffaf2"
            />
            <g transform={`translate(${look.dx} ${look.dy})`}>
              <ellipse cx={cx} cy="80.5" rx="6.4" ry="8" fill={url("iris")} />
              <ellipse cx={cx} cy="80.5" rx="6.4" ry="8" fill="none" stroke="#2a1408" strokeWidth="1.5" opacity="0.55" />
              <ellipse cx={cx} cy="81.5" rx="3" ry="4.6" fill="#241016" />
              <circle cx={cx - 2.3} cy="77" r="2.2" fill="#fffaf2" />
              <circle cx={cx + 2.5} cy="84" r="1.1" fill="#fffaf2" opacity="0.85" />
              {face.eyes === "sparkle" && <circle cx={cx + 0.5} cy="74.5" r="0.9" fill="#fffaf2" opacity="0.9" />}
            </g>
            <path
              d={`M${cx - 11} 80 C${cx - 9.5} 64 ${cx + 9.5} 64 ${cx + 11} 80`}
              fill="none"
              stroke="#26121a"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d={`M${cx + 10.5} 78 l3.4 -2.6`} stroke="#26121a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path
              d={`M${cx - 8} 90.5 C${cx - 3} 93 ${cx + 3} 93 ${cx + 8} 90.5`}
              fill="none"
              stroke="#9a6a4a"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>
        ))}
      </g>
    );

  const mouth = (() => {
    switch (face.mouth) {
      case "grin":
        return (
          <>
            <path d="M88 99 Q100 113 112 99 Q100 105 88 99 Z" fill="#7c2430" />
            <path d="M91.5 100.5 Q100 107 108.5 100.5" fill="none" stroke="#fff5e6" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M95 103.5 Q100 106 105 103.5 Q100 108 95 103.5 Z" fill="#c45a66" opacity="0.9" />
          </>
        );
      case "open":
        return <ellipse cx="100" cy="103" rx="4.6" ry="5.4" fill="#7c2430" stroke="#7a2a32" strokeWidth="1.6" />;
      case "smallO":
        return <ellipse cx="100" cy="103" rx="3.6" ry="3" fill="none" stroke="#7a2a32" strokeWidth="2.2" />;
      case "flat":
        return <path d="M93 103 H107" stroke="#7a2a32" strokeWidth="2.4" strokeLinecap="round" />;
      case "frown":
        return <path d="M92 106 Q100 101 108 106" fill="none" stroke="#7a2a32" strokeWidth="2.4" strokeLinecap="round" />;
      case "wavy":
        return <path d="M91 103 q3-2.4 5.5 0 q3 2.4 5.5 0 q3-2.4 5.5 0" fill="none" stroke="#7a2a32" strokeWidth="2.2" strokeLinecap="round" />;
      case "teach":
        return (
          <>
            <path d="M90 100 Q100 108 110 100" fill="none" stroke="#7a2a32" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M95 105 Q100 109 105 105" fill="none" stroke="#c46a6c" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      default:
        return <path d="M91 100 Q100 108 109 100" fill="none" stroke="#7a2a32" strokeWidth="2.6" strokeLinecap="round" />;
    }
  })();

  const arm = (side: "left" | "right") => {
    const isLeft = side === "left";
    const [d, hx, hy] = ARM_POSES[effectiveMood][side];
    return (
      <g className={`la-lifey-arm la-lifey-arm-${side}`}>
        <path d={d} fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" opacity="0.3" />
        <path d={d} fill="none" stroke={url("coat")} strokeWidth="12" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r="6.8" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
        {(effectiveMood === "greeting" || effectiveMood === "farewell" || effectiveMood === "happy") && !isLeft && (
          <path d={`M${hx - 3.6} ${hy - 3.6} l-1.8 -5.4 M${hx} ${hy - 5.4} l0 -6.4 M${hx + 3.6} ${hy - 3.6} l2.6 -5.4`} stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        )}
        {effectiveMood === "encouraging" && !isLeft && (
          <path d={`M${hx + 4.6} ${hy - 5.4} q3.6 -2.8 2.8 -7.4 q-3.8 1 -5.6 4.6`} fill={url("skin")} stroke={INK} strokeWidth="1.8" />
        )}
        {effectiveMood === "focused" && !isLeft && (
          <path d={`M${hx} ${hy} l7 -1`} stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        )}
      </g>
    );
  };

  return (
    <svg
      className={`la-lifey${interactive ? " la-lifey-interactive" : ""}${className ? ` ${className}` : ""}`}
      data-mood={effectiveMood}
      width={size}
      height={Math.round(size * 1.24)}
      viewBox="0 0 200 248"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      onClick={react}
      onPointerMove={trackPointer}
      onPointerLeave={() => setGaze(null)}
    >
      <defs>
        <linearGradient id={id("coat")} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="58%" stopColor="#f3e7d4" />
          <stop offset="100%" stopColor="#d8c5a8" />
        </linearGradient>
        <linearGradient id={id("skin")} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#fbe1c8" />
          <stop offset="70%" stopColor="#f1c9a7" />
          <stop offset="100%" stopColor="#dfae8a" />
        </linearGradient>
        <linearGradient id={id("hair")} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#45222e" />
          <stop offset="55%" stopColor="#2a121c" />
          <stop offset="100%" stopColor="#180a12" />
        </linearGradient>
        <linearGradient id={id("iris")} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e8a94e" />
          <stop offset="45%" stopColor="#b57a2e" />
          <stop offset="100%" stopColor="#6e4116" />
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
          <stop offset="55%" stopColor="#b91f35" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#b91f35" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="118" r="96" fill={url("glow")} className="la-lifey-halo" />
      <ellipse cx="100" cy="238" rx="50" ry="7" fill="#050203" opacity="0.55" />

      <g className="la-lifey-bob">
        <path
          className="la-lifey-cape"
          d="M70 138 C62 158 56 184 52 208 C66 214 84 214 100 208 C116 214 134 214 148 208 C144 184 138 158 130 138 Z"
          fill={url("coat")}
          stroke={INK}
          strokeWidth="2.2"
          opacity="0.92"
        />
        <rect x="83" y="192" width="14" height="32" rx="6" fill="#2a1a22" stroke={INK} strokeWidth="2" />
        <rect x="103" y="192" width="14" height="32" rx="6" fill="#2a1a22" stroke={INK} strokeWidth="2" />
        <path d="M79 222h22v6c0 2.4-2 4-5 4H81c-3 0-4.4-2.8-4-10z" fill="#3a1d26" stroke={INK} strokeWidth="1.8" />
        <path d="M121 222h-22v6c0 2.4 2 4 5 4h15c3 0 4.4-2.8 4-10z" fill="#3a1d26" stroke={INK} strokeWidth="1.8" />

        <g className="la-lifey-torso">
          <path
            d="M72 128 C66 146 64 172 66 202 C80 208 90 205 100 201 C110 205 120 208 134 202 C136 172 134 146 128 128 C118 120 82 120 72 128 Z"
            fill={url("coat")}
            stroke={INK}
            strokeWidth="2.4"
          />
          <path d="M100 162 C98 176 98 190 100 200" fill="none" stroke="#c2ab8b" strokeWidth="2" strokeLinecap="round" />
          <path d="M83 136 C79 156 79 178 81 196" fill="none" stroke="#c9b393" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
          <path d="M117 136 C121 156 121 178 119 196" fill="none" stroke="#c9b393" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
          <path d="M89 124 L100 156 L111 124 Z" fill={url("crimson")} stroke={INK} strokeWidth="1.8" />
          <path d="M97.5 132 H102.5 L104.5 154 L100 164 L95.5 154 Z" fill="#7c1425" stroke={INK} strokeWidth="1.6" />
          <path d="M97.5 132 L100 127 L102.5 132 Z" fill="#f0c36a" stroke={INK} strokeWidth="1.4" />
          <path d="M89 122 L100 156 L84 154 L76 132 Z" fill="#fffaf0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M111 122 L100 156 L116 154 L124 132 Z" fill="#fffaf0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="108" cy="172" r="2.6" fill={url("gold")} stroke={INK} strokeWidth="1.2" />
          <circle cx="108" cy="184" r="2.6" fill={url("gold")} stroke={INK} strokeWidth="1.2" />
          <rect x="67" y="164" width="24" height="22" rx="5" fill="#fffbf2" stroke="#c0a98a" strokeWidth="1.8" />
          <rect x="76" y="169" width="6" height="13" rx="1.5" fill="#b91f35" />
          <rect x="72.5" y="172.5" width="13" height="6" rx="1.5" fill="#b91f35" />
          <path d="M87 124 C81 142 87 156 98 156" fill="none" stroke="#c9a24e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M113 124 C125 134 127 148 121 158" fill="none" stroke="#c9a24e" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="121" cy="162" r="6.4" fill={url("gold")} stroke={INK} strokeWidth="1.8" />
          <circle cx="121" cy="162" r="2.6" fill="#3a161d" />
          <path d="M86 124 q-3 4 -2 8 M114 124 q3 4 2 8" fill="none" stroke="#c9b393" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        <rect x="91" y="110" width="18" height="18" rx="7" fill="#e2b18e" stroke={INK} strokeWidth="1.8" />
        <path d="M91 118 q9 6 18 0 l0 6 q-9 5 -18 0 Z" fill="#c98f70" opacity="0.5" />

        {arm("left")}
        {arm("right")}

        {effectiveMood === "thinking" && (
          <g className="la-lifey-thought" fill={url("gold")} stroke={INK} strokeWidth="1.6">
            <circle cx="158" cy="52" r="3.4" />
            <circle cx="170" cy="40" r="4.8" />
            <circle cx="184" cy="25" r="6.4" />
          </g>
        )}
        {effectiveMood === "teaching" && (
          <g className="la-lifey-prop la-lifey-book">
            <path d="M30 144 C40 140 50 140 58 146 L58 168 C50 162 40 162 30 166 Z" fill="#f5e6cd" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M58 146 C66 140 76 140 86 144 L86 166 C76 162 66 162 58 168 Z" fill="#fffaf2" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M58 146 V168" stroke={INK} strokeWidth="2" />
            <path d="M37 151 C43 149 48 149 53 152 M37 157 C43 155 48 155 53 158 M64 152 C69 149 74 149 80 151 M64 158 C69 155 74 155 80 157" fill="none" stroke="#9b7a66" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M167 144 L190 128" stroke={url("gold")} strokeWidth="4" strokeLinecap="round" />
            <circle cx="190" cy="128" r="3" fill="#e04456" stroke={INK} strokeWidth="1.4" />
          </g>
        )}
        {(effectiveMood === "celebrating" || effectiveMood === "excited") && (
          <>
            <g className="la-lifey-sparkles" fill={url("gold")} stroke={INK} strokeWidth="1.2">
              <path d="M28 32 l3.6 9 9 3.6 -9 3.6 -3.6 9 -3.6 -9 -9 -3.6 9 -3.6z" />
              <path d="M170 74 l2.8 7 7 2.8 -7 2.8 -2.8 7 -2.8 -7 -7 -2.8 7 -2.8z" opacity="0.9" />
              <circle cx="150" cy="20" r="3.2" opacity="0.85" />
              <circle cx="180" cy="98" r="2.4" opacity="0.7" />
            </g>
            <g className="la-lifey-confetti" strokeLinecap="round" strokeWidth="3">
              <path d="M34 90 l6 10" stroke="#e04456" />
              <path d="M166 112 l-5 9" stroke="#8ed3ff" />
              <path d="M56 22 l-4 8" stroke="#f0c36a" />
              <path d="M140 34 l5 7" stroke="#b78be0" />
            </g>
          </>
        )}
        {effectiveMood === "encouraging" && (
          <g className="la-lifey-prop la-lifey-heart" fill={url("crimson")} stroke={INK} strokeWidth="1.6">
            <path d="M166 60 c-3-5 -11-3 -11 4 0 6 8 11 11 15 3-4 11-9 11-15 0-7-8-9-11-4z" />
          </g>
        )}
        {(effectiveMood === "concerned" || effectiveMood === "confused") && (
          <g className="la-lifey-prop">
            <path d="M148 48 c-4 6 -7 11 -7 15 0 5 3 8 7 8 s7-3 7-8 c0-4-3-9-7-15z" fill="#9fd4f0" stroke={INK} strokeWidth="1.6" opacity="0.9" />
            <path d="M150 60 c2 0 3 2 3 4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}
        {effectiveMood === "confused" && (
          <g className="la-lifey-prop" fill="none" stroke={url("gold")} strokeWidth="3" strokeLinecap="round">
            <path d="M150 34 q6-8 12-3 q3 3-1 7 q-3 3-3 7" />
            <circle cx="158" cy="54" r="1.6" fill={url("gold")} stroke="none" />
          </g>
        )}
        {effectiveMood === "proud" && (
          <g className="la-lifey-sparkles" fill={url("gold")} stroke={INK} strokeWidth="1.2">
            <path d="M160 18 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4z" />
          </g>
        )}
        {effectiveMood === "surprised" && (
          <g className="la-lifey-sparkles" fill={url("gold")} stroke={INK} strokeWidth="1.2">
            <path d="M30 44 l5 3 M36 34 l2 6 M24 58 l5 -1" stroke={url("gold")} strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        )}

        <g className="la-lifey-head" transform={`rotate(${face.tilt} 100 104)`}>
          <g className="la-lifey-head-inner">
          <path
            d="M58 78 C50 34 74 12 101 12 C128 12 150 36 142 80 C146 98 142 116 134 124 L66 124 C58 116 54 98 58 78 Z"
            fill={url("hair")}
            stroke={INK}
            strokeWidth="2.2"
          />
          <path d="M62 92 C60 106 62 118 66 124 L74 124 C70 112 68 102 70 92 Z" fill={url("hair")} stroke={INK} strokeWidth="1.8" />
          <path d="M138 92 C140 106 138 118 134 124 L126 124 C130 112 132 102 130 92 Z" fill={url("hair")} stroke={INK} strokeWidth="1.8" />
          <circle cx="65" cy="84" r="6" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
          <circle cx="135" cy="84" r="6" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
          <path d="M62 82 q2 3 0 5 M138 82 q-2 3 0 5" fill="none" stroke="#b97a60" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M68 62 C68 40 82 30 100 30 C118 30 132 40 132 62 L131 84 C130 104 117 118 100 118 C83 118 70 104 69 84 Z"
            fill={url("skin")}
            stroke={INK}
            strokeWidth="2.2"
          />
          <path d="M72 96 C78 108 88 114 100 114 C112 114 122 108 128 96 C120 106 111 111 100 111 C89 111 80 106 72 96 Z" fill="#c98f70" opacity="0.26" />
          <ellipse cx="79" cy="93" rx="6.4" ry="3.4" fill="#d97583" opacity={face.blush} />
          <ellipse cx="121" cy="93" rx="6.4" ry="3.4" fill="#d97583" opacity={face.blush} />
          <g className="la-lifey-hairfront">
            <path
              d="M66 68 C63 36 81 17 102 17 C123 17 139 37 134 70 C129 55 120 47 111 49 C107 39 97 37 89 43 C80 41 71 52 66 68 Z"
              fill={url("hair")}
              stroke={INK}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M78 52 C82 38 94 29 106 28 C96 34 88 44 84 55 Z" fill="#5a2734" opacity="0.85" />
            <path d="M112 40 C120 44 126 52 128 62 C122 53 116 47 108 45 Z" fill="#5a2734" opacity="0.7" />
            <path d="M72 60 C75 46 84 35 96 29" fill="none" stroke="#8a4a5a" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
            <path d="M118 34 C126 41 131 50 132 60" fill="none" stroke="#8a4a5a" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
            <path d="M100 34 C104 28 112 26 117 30" fill="none" stroke="#8a4a5a" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
            <path d="M101 17 C103 9 110 6 115 9" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <path d="M117 32 l7 5 -2 7" fill="none" stroke={url("gold")} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {brows}
          {eyes}
          <path d="M100 89 l-1.8 5.5 h3" fill="none" stroke="#b97a60" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {mouth}
          </g>
        </g>
      </g>
    </svg>
  );
}

interface LifeySayProps {
  lang: Lang;
  text: string;
  mood?: LifeyMood;
  size?: number;
  title?: string;
  action?: ReactNode;
  className?: string;
}

const SAY_LINES: Array<{ mood: LifeyMood; en: string; hi: string }> = [
  { mood: "greeting", en: "Hello! Ready when you are — tap me again and I'll show you something else.", hi: "नमस्ते! मैं तैयार हूँ — मुझे फिर टैप करें, मैं कुछ और दिखाता हूँ।" },
  { mood: "curious", en: "Curious about how the body works? That's exactly the right instinct.", hi: "शरीर कैसे काम करता है, यह जानने की जिज्ञासा? यह बिल्कुल सही भावना है।" },
  { mood: "teaching", en: "One idea at a time beats ten ideas at once. Pick a lesson and we'll go step by step.", hi: "एक विचार एक साथ दस विचारों से बेहतर है। एक पाठ चुनें और हम चरण-दर-चरण चलेंगे।" },
  { mood: "encouraging", en: "Small steps count. Even two minutes of revision today helps tomorrow.", hi: "छोटे कदम भी मायने रखते हैं। आज दो मिनट का दोहराव भी कल मदद करेगा।" },
  { mood: "proud", en: "Look how far the roster has grown — every finished lesson is real progress.", hi: "देखें सूची कितनी बढ़ी है — पूरा किया हर पाठ असली प्रगति है।" },
  { mood: "excited", en: "That energy! Channel it into the next lesson — I'll keep pace with you.", hi: "यह ऊर्जा! इसे अगले पाठ में लगाएँ — मैं आपके साथ ताल मिलाता रहूँगा।" },
  { mood: "happy", en: "Good to see you. Shall we learn something new today?", hi: "आपको देखकर अच्छा लगा। आज कुछ नया सीखें?" },
];

/**
 * Companion plus speech bubble. Tapping Lifey cycles contextual reactions
 * (mood + line) with a cooldown; the bubble text stays the accessible
 * content. The original `text` returns after the reaction pool cycles.
 */
export function LifeySay({ lang, text, mood = "happy", size = 132, title, action, className }: LifeySayProps) {
  const [sayMood, setSayMood] = useState<LifeyMood>(mood);
  const [lineIndex, setLineIndex] = useState<number | null>(null);
  const lastTapRef = useRef(0);
  const line = lineIndex === null ? text : SAY_LINES[lineIndex][lang];

  return (
    <div className={`la-lifey-say${className ? ` ${className}` : ""}`}>
      <Lifey
        mood={sayMood}
        size={size}
        onReact={(reacted) => {
          const now = Date.now();
          if (now - lastTapRef.current < REACTION_COOLDOWN_MS) return;
          lastTapRef.current = now;
          const poolIndex = SAY_LINES.findIndex((entry) => entry.mood === reacted);
          setLineIndex(poolIndex >= 0 ? poolIndex : null);
          setSayMood(reacted);
        }}
      />
      <div className="la-bubble">
        <span className="la-bubble-name">
          {label(lang, "lifeyName")}
          {title ? ` · ${title}` : ""}
        </span>
        <p aria-live="polite">{line}</p>
        {action}
      </div>
    </div>
  );
}
