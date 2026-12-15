import { useId, type ReactNode } from "react";
import { label, type Lang } from "./ui";

/**
 * Lifey, the academy's medical companion.
 *
 * Drawn as inline SVG rather than shipped as raster art: it scales cleanly,
 * inherits the theme, adds no network request and stays light on a phone.
 * Each mood changes the face and pose, so the mascot carries meaning instead
 * of being the same picture repeated. All motion is CSS and is disabled under
 * `prefers-reduced-motion`.
 */

export type LifeyMood = "happy" | "teaching" | "thinking" | "celebrating" | "encouraging" | "concerned";

interface LifeyProps {
  mood?: LifeyMood;
  size?: number;
  className?: string;
  /** Decorative by default; the speech bubble carries the words. */
  title?: string;
}

export function Lifey({ mood = "happy", size = 160, className, title }: LifeyProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const bodyId = `lifey-body-${uid}`;
  const capeId = `lifey-cape-${uid}`;
  const screenId = `lifey-screen-${uid}`;
  const glowId = `lifey-glow-${uid}`;

  const armsUp = mood === "celebrating" || mood === "encouraging";
  const eyes = (() => {
    switch (mood) {
      case "celebrating":
        return (
          <>
            <path d="M76 72q6-9 12 0" className="la-lifey-eye" />
            <path d="M112 72q6-9 12 0" className="la-lifey-eye" />
          </>
        );
      case "thinking":
        return (
          <>
            <circle cx="85" cy="69" r="4.6" className="la-lifey-eye-fill" />
            <circle cx="119" cy="67" r="4.6" className="la-lifey-eye-fill" />
            <circle cx="86.6" cy="67.4" r="1.3" fill="#f5e6cd" />
            <circle cx="120.6" cy="65.4" r="1.3" fill="#f5e6cd" />
          </>
        );
      case "concerned":
        return (
          <>
            <path d="M77 67q6 4 12 0" className="la-lifey-eye" />
            <path d="M111 67q6 4 12 0" className="la-lifey-eye" />
          </>
        );
      default:
        return (
          <>
            <circle cx="84" cy="70" r="5" className="la-lifey-eye-fill la-lifey-eye" />
            <circle cx="116" cy="70" r="5" className="la-lifey-eye-fill la-lifey-eye" />
            <circle cx="85.8" cy="68.2" r="1.5" fill="#f5e6cd" />
            <circle cx="117.8" cy="68.2" r="1.5" fill="#f5e6cd" />
          </>
        );
    }
  })();

  const mouth = (() => {
    switch (mood) {
      case "celebrating":
        return <path d="M90 82q10 12 20 0q-10 5-20 0" fill="#f5e6cd" stroke="none" opacity="0.95" />;
      case "thinking":
        return <ellipse cx="100" cy="85" rx="4.5" ry="3.4" fill="none" className="la-lifey-eye" />;
      case "concerned":
        return <path d="M93 86h14" className="la-lifey-eye" />;
      case "teaching":
        return <path d="M92 83q8 6 16 0" className="la-lifey-eye" />;
      default:
        return <path d="M91 82q9 8 18 0" className="la-lifey-eye" />;
    }
  })();

  return (
    <svg
      className={`la-lifey${className ? ` ${className}` : ""}`}
      data-mood={mood}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={bodyId} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="55%" stopColor="#f5e6cd" />
          <stop offset="100%" stopColor="#d8c4a4" />
        </linearGradient>
        <linearGradient id={capeId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#b91f35" />
          <stop offset="100%" stopColor="#4a101d" />
        </linearGradient>
        <linearGradient id={screenId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1a0b10" />
          <stop offset="100%" stopColor="#2c1018" />
        </linearGradient>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#d9a441" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#d9a441" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="100" cy="182" rx="52" ry="9" fill={`url(#${glowId})`} opacity="0.5" />

      <g className="la-lifey-bob">
        {/* cape */}
        <path
          className="la-lifey-cape"
          d="M72 122c-14 18-26 34-30 52 14 4 26 3 38-3 8 4 32 4 40 0 12 6 24 7 38 3-4-18-16-34-30-52z"
          fill={`url(#${capeId})`}
          stroke="#7d1526"
          strokeWidth="2"
        />

        {/* legs */}
        <rect x="78" y="158" width="16" height="18" rx="7" fill="#cdb896" stroke="#3a1b22" strokeWidth="2" />
        <rect x="106" y="158" width="16" height="18" rx="7" fill="#cdb896" stroke="#3a1b22" strokeWidth="2" />

        {/* arms */}
        <rect
          x="50"
          y="112"
          width="18"
          height="34"
          rx="9"
          fill={`url(#${bodyId})`}
          stroke="#3a1b22"
          strokeWidth="2"
          className="la-lifey-arm la-lifey-arm-left"
          transform={armsUp ? "rotate(-38 59 129)" : undefined}
        />
        <rect
          x="132"
          y="112"
          width="18"
          height="34"
          rx="9"
          fill={`url(#${bodyId})`}
          stroke="#3a1b22"
          strokeWidth="2"
          className="la-lifey-arm la-lifey-arm-right"
          transform={armsUp ? "rotate(38 141 129)" : undefined}
        />

        {/* body */}
        <rect x="62" y="96" width="76" height="72" rx="26" fill={`url(#${bodyId})`} stroke="#3a1b22" strokeWidth="2.4" />

        {/* red cross */}
        <g className="la-lifey-cross">
          <rect x="94" y="112" width="12" height="34" rx="3" fill="#b91f35" />
          <rect x="83" y="123" width="34" height="12" rx="3" fill="#b91f35" />
          <rect x="96.5" y="114" width="3" height="30" rx="1.5" fill="#e04456" opacity="0.7" />
        </g>

        {/* head */}
        <rect x="48" y="34" width="104" height="80" rx="32" fill={`url(#${bodyId})`} stroke="#3a1b22" strokeWidth="2.6" />
        <rect x="58" y="46" width="84" height="54" rx="18" fill={`url(#${screenId})`} stroke="#7d1526" strokeWidth="1.6" />
        <g className="la-lifey-face">{eyes}</g>
        <g className="la-lifey-mouth">{mouth}</g>

        {/* cheeks */}
        <circle cx="69" cy="84" r="5" fill="#b91f35" opacity="0.28" />
        <circle cx="131" cy="84" r="5" fill="#b91f35" opacity="0.28" />

        {/* headset */}
        <path d="M48 66C46 40 66 24 100 24s54 16 52 42" fill="none" stroke="#b98a46" strokeWidth="5" strokeLinecap="round" />
        <rect x="38" y="62" width="14" height="26" rx="7" fill="#b98a46" stroke="#3a1b22" strokeWidth="2" />
        <rect x="148" y="62" width="14" height="26" rx="7" fill="#b98a46" stroke="#3a1b22" strokeWidth="2" />
        <path d="M45 88c0 10 8 14 16 14" fill="none" stroke="#b98a46" strokeWidth="3" strokeLinecap="round" />
        <circle cx="63" cy="102" r="3.4" fill="#b91f35" />

        {/* antenna */}
        <path d="M100 24V13" stroke="#b98a46" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="11" r="5" fill="#d9a441" stroke="#7d1526" strokeWidth="1.5" className="la-lifey-antenna" />

        {mood === "thinking" && (
          <g className="la-lifey-thought" fill="#d9a441">
            <circle cx="160" cy="52" r="3" opacity="0.85" />
            <circle cx="170" cy="42" r="4.2" opacity="0.65" />
            <circle cx="181" cy="30" r="5.5" opacity="0.45" />
          </g>
        )}

        {mood === "celebrating" && (
          <g className="la-lifey-sparkles" fill="#d9a441">
            <path d="M32 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
            <path d="M168 92l2.4 6.4 6.4 2.4-6.4 2.4L168 110l-2.4-6.8-6.4-2.4 6.4-2.4z" opacity="0.8" />
            <circle cx="150" cy="24" r="3" opacity="0.75" />
          </g>
        )}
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

/** Mascot plus speech bubble. The bubble is the accessible content. */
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
