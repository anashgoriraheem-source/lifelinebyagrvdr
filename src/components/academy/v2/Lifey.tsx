import { useId, type ReactNode } from "react";
import { label, type Lang } from "./ui";

/**
 * Lifey, the academy's medical companion — an anime-inspired young doctor in
 * a white coat with a stethoscope and a crimson tie.
 *
 * Drawn as inline SVG rather than shipped as raster art: it scales cleanly,
 * inherits the theme, adds no network request and stays light on a phone.
 * Each mood changes the expression, pose and props (a wave, a pointer and an
 * open book, a thinking hand, a cheer, a thumbs-up, a comforting gesture), so
 * the companion carries meaning instead of repeating one static picture. All
 * motion is CSS and is disabled under `prefers-reduced-motion`.
 */

export type LifeyMood = "happy" | "teaching" | "thinking" | "celebrating" | "encouraging" | "concerned";

interface LifeyProps {
  mood?: LifeyMood;
  size?: number;
  className?: string;
  /** Decorative by default; the speech bubble carries the words. */
  title?: string;
}

const INK = "#3a161d";

export function Lifey({ mood = "happy", size = 160, className, title }: LifeyProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `lifey-${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;

  const eyesOpen = mood !== "celebrating";
  const look = mood === "thinking" ? { dx: 2.6, dy: -2.2 } : mood === "concerned" ? { dx: 0, dy: 1.4 } : { dx: 0, dy: 0 };

  const brows = (() => {
    switch (mood) {
      case "thinking":
        return (
          <>
            <path d="M77 60q7-2 13 1" className="la-lifey-brow" />
            <path d="M111 61q6-4 12-1" className="la-lifey-brow" />
          </>
        );
      case "concerned":
        return (
          <>
            <path d="M77 60q7 2 13-2" className="la-lifey-brow" />
            <path d="M110 58q6 4 13 2" className="la-lifey-brow" />
          </>
        );
      case "celebrating":
        return (
          <>
            <path d="M77 59q7-5 13-1" className="la-lifey-brow" />
            <path d="M110 58q6-4 13 1" className="la-lifey-brow" />
          </>
        );
      case "teaching":
        return (
          <>
            <path d="M77 60q7-4 13 0" className="la-lifey-brow" />
            <path d="M110 60q6-4 13 0" className="la-lifey-brow" />
          </>
        );
      default:
        return (
          <>
            <path d="M77 60q7-3 13 0" className="la-lifey-brow" />
            <path d="M110 60q6-3 13 0" className="la-lifey-brow" />
          </>
        );
    }
  })();

  const eyes = !eyesOpen ? (
    <>
      <path d="M76 76q8-10 16 0" className="la-lifey-eye-line" />
      <path d="M108 76q8-10 16 0" className="la-lifey-eye-line" />
    </>
  ) : (
    <g className="la-lifey-blink">
      {[84, 116].map((cx) => (
        <g key={cx}>
          <path
            d={`M${cx - 10} 74 C${cx - 9} 62 ${cx + 9} 62 ${cx + 10} 74 C${cx + 8} 85 ${cx - 8} 85 ${cx - 10} 74 Z`}
            fill="#fffaf2"
          />
          <g transform={`translate(${look.dx} ${look.dy})`}>
            <ellipse cx={cx} cy="74.4" rx="6.6" ry="7.4" fill={url("iris")} />
            <ellipse cx={cx} cy="75" rx="3" ry="4" fill="#2a1018" />
            <circle cx={cx - 2.4} cy="71.2" r="2.2" fill="#fffaf2" />
            <circle cx={cx + 2.6} cy="77.4" r="1.1" fill="#fffaf2" opacity="0.8" />
          </g>
          <path
            d={`M${cx - 10.6} 74 C${cx - 9} 61.4 ${cx + 9} 61.4 ${cx + 10.6} 74`}
            fill="none"
            stroke="#2b1219"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      ))}
      {/* small determined lines under the eyes when thinking or concerned */}
      {mood === "thinking" && (
        <>
          <path d="M77 83q4-1 7 0" className="la-lifey-cheek-line" />
          <path d="M116 83q4-1 7 0" className="la-lifey-cheek-line" />
        </>
      )}
    </g>
  );

  const mouth = (() => {
    switch (mood) {
      case "celebrating":
        return (
          <>
            <path d="M89 91 Q100 103 111 91 Q100 96 89 91 Z" fill="#8a2a34" />
            <path d="M92 93 Q100 99 108 93" fill="none" stroke="#fff5e6" strokeWidth="2.4" strokeLinecap="round" />
          </>
        );
      case "teaching":
        return (
          <>
            <path d="M91 92 Q100 99 109 91" fill="none" stroke="#7a2a32" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M95 97 Q100 101 105 97" fill="none" stroke="#c46a6c" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case "thinking":
        return <ellipse cx="102" cy="95" rx="3.8" ry="3.1" fill="none" stroke="#7a2a32" strokeWidth="2.2" />;
      case "concerned":
        return <path d="M93 96 Q100 93 107 96" fill="none" stroke="#7a2a32" strokeWidth="2.4" strokeLinecap="round" />;
      case "encouraging":
        return (
          <>
            <path d="M90 91 Q100 101 110 91" fill="none" stroke="#7a2a32" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M96 97 Q100 100 104 97" fill="none" stroke="#c46a6c" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      default:
        return <path d="M91 92 Q100 100 109 92" fill="none" stroke="#7a2a32" strokeWidth="2.6" strokeLinecap="round" />;
    }
  })();

  const headTilt = mood === "thinking" ? "rotate(-4 100 96)" : mood === "concerned" ? "rotate(3 100 96)" : undefined;

  const arm = (side: "left" | "right") => {
    const isLeft = side === "left";
    const paths: Record<LifeyMood, [string, number, number]> = {
      happy: isLeft
        ? ["M68 126 C60 140 58 152 60 164", 60, 166]
        : ["M132 126 C144 114 154 100 158 86", 160, 80],
      teaching: isLeft
        ? ["M68 126 C58 136 60 146 72 148", 76, 148]
        : ["M132 126 C146 130 156 136 164 138", 168, 138],
      thinking: isLeft
        ? ["M68 126 C58 140 62 152 76 152", 80, 150]
        : ["M132 126 C144 132 146 118 132 102", 128, 99],
      celebrating: isLeft
        ? ["M68 126 C54 114 44 100 42 86", 42, 80]
        : ["M132 126 C146 114 156 100 158 86", 158, 80],
      encouraging: isLeft
        ? ["M68 126 C58 138 64 150 80 150", 84, 149]
        : ["M132 126 C144 128 150 120 151 108", 152, 102],
      concerned: isLeft
        ? ["M68 126 C58 132 54 122 58 112", 59, 107]
        : ["M132 126 C122 136 112 136 106 128", 103, 125],
    };
    const [d, hx, hy] = paths[mood];
    return (
      <>
        <g className={`la-lifey-arm la-lifey-arm-${side}`}>
          <path d={d} fill="none" stroke={INK} strokeWidth="20" strokeLinecap="round" opacity="0.3" />
          <path d={d} fill="none" stroke="#cbb79a" strokeWidth="19" strokeLinecap="round" />
          <path d={d} fill="none" stroke={url("coat")} strokeWidth="14" strokeLinecap="round" />
          <circle cx={hx} cy={hy} r="7.6" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
          {mood === "happy" && !isLeft && (
            <path d={`M${hx - 4} ${hy - 4} l-2 -6 M${hx} ${hy - 6} l0 -7 M${hx + 4} ${hy - 4} l3 -6`} stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          )}
          {mood === "encouraging" && !isLeft && (
            <path d={`M${hx + 5} ${hy - 6} q4 -3 3 -8 q-4 1 -6 5`} fill={url("skin")} stroke={INK} strokeWidth="1.8" />
          )}
        </g>
      </>
    );
  };

  return (
    <svg
      className={`la-lifey${className ? ` ${className}` : ""}`}
      data-mood={mood}
      width={size}
      height={Math.round(size * 1.12)}
      viewBox="0 0 200 224"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={id("coat")} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="58%" stopColor="#f3e7d4" />
          <stop offset="100%" stopColor="#d5c1a3" />
        </linearGradient>
        <linearGradient id={id("skin")} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#fbe1c8" />
          <stop offset="70%" stopColor="#f1c9a7" />
          <stop offset="100%" stopColor="#dca884" />
        </linearGradient>
        <linearGradient id={id("hair")} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#3d1b25" />
          <stop offset="55%" stopColor="#25101a" />
          <stop offset="100%" stopColor="#160811" />
        </linearGradient>
        <linearGradient id={id("iris")} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f7cd74" />
          <stop offset="55%" stopColor="#d9a441" />
          <stop offset="100%" stopColor="#8e5a22" />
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
          <stop offset="0%" stopColor="#d9a441" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#b91f35" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#b91f35" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="108" r="96" fill={url("glow")} className="la-lifey-halo" />
      <ellipse cx="100" cy="212" rx="52" ry="8" fill="#050203" opacity="0.55" />

      <g className="la-lifey-bob">
        {/* coat tails behind the legs */}
        <path
          className="la-lifey-cape"
          d="M68 132 C60 150 54 172 50 194 C64 199 82 199 100 194 C118 199 136 199 150 194 C146 172 140 150 132 132 Z"
          fill={url("coat")}
          stroke={INK}
          strokeWidth="2.2"
          opacity="0.92"
        />

        {/* legs and shoes */}
        <rect x="82" y="176" width="15" height="26" rx="6" fill="#261820" stroke={INK} strokeWidth="2" />
        <rect x="103" y="176" width="15" height="26" rx="6" fill="#261820" stroke={INK} strokeWidth="2" />
        <path d="M78 201h23v6c0 2-2 4-5 4H80c-3 0-4-3-4-6z" fill="#3a1d26" stroke={INK} strokeWidth="1.8" />
        <path d="M122 201h-23v6c0 2 2 4 5 4h16c3 0 4-3 4-6z" fill="#3a1d26" stroke={INK} strokeWidth="1.8" />

        {/* torso coat */}
        <path
          d="M70 122 C64 138 62 160 64 186 C78 191 88 188 100 184 C112 188 122 191 136 186 C138 160 136 138 130 122 C120 114 80 114 70 122 Z"
          fill={url("coat")}
          stroke={INK}
          strokeWidth="2.4"
        />
        {/* coat fold shading */}
        <path d="M100 150 C98 162 98 176 100 186" fill="none" stroke="#c2ab8b" strokeWidth="2" strokeLinecap="round" />
        <path d="M82 130 C78 148 78 168 80 184" fill="none" stroke="#c9b393" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        <path d="M118 130 C122 148 122 168 120 184" fill="none" stroke="#c9b393" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />

        {/* crimson shirt and tie */}
        <path d="M88 118 L100 150 L112 118 Z" fill={url("crimson")} stroke={INK} strokeWidth="1.8" />
        <path d="M97 126 H103 L105 148 L100 158 L95 148 Z" fill="#7c1425" stroke={INK} strokeWidth="1.6" />
        <path d="M97 126 L100 121 L103 126 Z" fill="#f0c36a" stroke={INK} strokeWidth="1.4" />

        {/* coat lapels */}
        <path d="M88 116 L100 150 L84 148 L76 126 Z" fill="#fffaf0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M112 116 L100 150 L116 148 L124 126 Z" fill="#fffaf0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />

        {/* coat buttons */}
        <circle cx="107" cy="162" r="2.6" fill={url("gold")} stroke={INK} strokeWidth="1.2" />
        <circle cx="107" cy="174" r="2.6" fill={url("gold")} stroke={INK} strokeWidth="1.2" />

        {/* pocket and red cross badge */}
        <rect x="66" y="154" width="24" height="22" rx="5" fill="#fffbf2" stroke="#c0a98a" strokeWidth="1.8" />
        <rect x="75" y="159" width="6" height="13" rx="1.5" fill="#b91f35" />
        <rect x="71.5" y="162.5" width="13" height="6" rx="1.5" fill="#b91f35" />
        <path d="M85 154v-10" stroke={url("gold")} strokeWidth="3" strokeLinecap="round" />
        <circle cx="85" cy="143" r="2.6" fill="#e04456" stroke={INK} strokeWidth="1.2" />

        {/* stethoscope */}
        <path d="M86 118 C80 136 86 150 97 150" fill="none" stroke="#c9a24e" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M114 118 C126 128 128 142 122 152" fill="none" stroke="#c9a24e" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="122" cy="156" r="6.4" fill={url("gold")} stroke={INK} strokeWidth="1.8" />
        <circle cx="122" cy="156" r="2.6" fill="#3a161d" />

        {/* neck */}
        <rect x="91" y="104" width="18" height="18" rx="7" fill="#e2b18e" stroke={INK} strokeWidth="1.8" />

        {/* arms (drawn over torso, below the head) */}
        {arm("left")}
        {arm("right")}

        {/* mood props behind/around head */}
        {mood === "thinking" && (
          <g className="la-lifey-thought" fill={url("gold")} stroke={INK} strokeWidth="1.6">
            <circle cx="158" cy="50" r="3.4" />
            <circle cx="170" cy="38" r="4.8" />
            <circle cx="184" cy="23" r="6.4" />
          </g>
        )}

        {mood === "teaching" && (
          <g className="la-lifey-prop la-lifey-book">
            <path d="M30 138 C40 134 50 134 58 140 L58 162 C50 156 40 156 30 160 Z" fill="#f5e6cd" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M58 140 C66 134 76 134 86 138 L86 160 C76 156 66 156 58 162 Z" fill="#fffaf2" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M58 140 V162" stroke={INK} strokeWidth="2" />
            <path d="M37 145 C43 143 48 143 53 146 M37 151 C43 149 48 149 53 152 M64 146 C69 143 74 143 80 145 M64 152 C69 149 74 149 80 151" fill="none" stroke="#9b7a66" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M167 138 L190 122" stroke={url("gold")} strokeWidth="4" strokeLinecap="round" />
            <circle cx="190" cy="122" r="3" fill="#e04456" stroke={INK} strokeWidth="1.4" />
          </g>
        )}

        {mood === "celebrating" && (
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

        {mood === "encouraging" && (
          <g className="la-lifey-prop la-lifey-heart" fill={url("crimson")} stroke={INK} strokeWidth="1.6">
            <path d="M166 60 c-3-5 -11-3 -11 4 0 6 8 11 11 15 3-4 11-9 11-15 0-7-8-9-11-4z" />
          </g>
        )}

        {mood === "concerned" && (
          <g className="la-lifey-prop">
            <path d="M148 48 c-4 6 -7 11 -7 15 0 5 3 8 7 8 s7-3 7-8 c0-4-3-9-7-15z" fill="#9fd4f0" stroke={INK} strokeWidth="1.6" opacity="0.9" />
            <path d="M150 60 c2 0 3 2 3 4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}

        {/* head */}
        <g className="la-lifey-head" transform={headTilt}>
          {/* back hair */}
          <path
            d="M60 74 C54 36 76 16 100 16 C124 16 146 36 140 74 C144 88 140 102 134 108 L66 108 C60 102 56 88 60 74 Z"
            fill={url("hair")}
            stroke={INK}
            strokeWidth="2.2"
          />
          {/* ears */}
          <circle cx="64" cy="78" r="6.4" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
          <circle cx="136" cy="78" r="6.4" fill={url("skin")} stroke={INK} strokeWidth="1.8" />
          {/* face */}
          <path
            d="M66 66 C66 43 82 34 100 34 C118 34 134 43 134 66 L134 82 C134 101 118 113 100 113 C82 113 66 101 66 82 Z"
            fill={url("skin")}
            stroke={INK}
            strokeWidth="2.2"
          />
          {/* soft face shading */}
          <path d="M70 92 C76 104 88 110 100 110 C112 110 124 104 130 92 C122 102 112 107 100 107 C88 107 78 102 70 92 Z" fill="#c98f70" opacity="0.28" />
          {/* blush */}
          <ellipse cx="78" cy="88" rx="6" ry="3.2" fill="#d97583" opacity="0.32" />
          <ellipse cx="122" cy="88" rx="6" ry="3.2" fill="#d97583" opacity="0.32" />
          {/* front hair / bangs */}
          <path
            className="la-lifey-hair"
            d="M64 68 C62 38 80 20 102 20 C124 20 140 40 136 70 C131 58 122 52 114 54 C110 45 100 42 91 48 C82 47 72 55 64 68 Z"
            fill={url("hair")}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M92 46 C96 36 108 33 116 40 C108 39 100 42 95 52 Z" fill="#5a2734" opacity="0.8" />
          <path d="M70 58 C72 46 80 36 92 30" fill="none" stroke="#7a3a48" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
          {/* gold hairpin */}
          <path d="M118 33 l7 5 -2 7" fill="none" stroke={url("gold")} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

          {brows}
          {eyes}
          {/* nose */}
          <path d="M100 83 l-1.6 5 h2.6" fill="none" stroke="#b97a60" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {mouth}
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

/** Companion plus speech bubble. The bubble is the accessible content. */
export function LifeySay({ lang, text, mood = "happy", size = 132, title, action, className }: LifeySayProps) {
  return (
    <div className={`la-lifey-say${className ? ` ${className}` : ""}`}>
      <Lifey mood={mood} size={size} />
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
