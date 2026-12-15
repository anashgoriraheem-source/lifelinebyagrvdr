import { useId } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Illustrated achievement medallion: an ornate gold-and-crimson shield with a
 * star crest and the achievement's own icon on top. Locked badges keep the
 * same silhouette in muted stone so progress is readable at a glance.
 */

interface Props {
  icon: LucideIcon;
  earned: boolean;
  size?: number;
  className?: string;
}

export function Medal({ icon: Icon, earned, size = 58, className }: Props) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const gold = `la-medal-gold-${uid}`;
  const red = `la-medal-red-${uid}`;

  return (
    <span
      className={`la-medal${className ? ` ${className}` : ""}`}
      data-earned={earned || undefined}
      aria-hidden="true"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 64 72" width={size} height={size} focusable="false">
        <defs>
          <linearGradient id={gold} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbe3ad" />
            <stop offset="50%" stopColor="#d9a441" />
            <stop offset="100%" stopColor="#8d6529" />
          </linearGradient>
          <linearGradient id={red} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e04456" />
            <stop offset="55%" stopColor="#b91f35" />
            <stop offset="100%" stopColor="#4a101d" />
          </linearGradient>
        </defs>
        {/* ribbon tails */}
        <path d="M20 42 L13 70 L25 63 L31 70 L32 46 Z" fill={`url(#${red})`} stroke="#3a161d" strokeWidth="1.6" />
        <path d="M44 42 L51 70 L39 63 L33 70 L32 46 Z" fill={`url(#${red})`} stroke="#3a161d" strokeWidth="1.6" />
        {/* crest shield */}
        <path
          d="M32 3 L57 11 V32 C57 46 46 55 32 61 C18 55 7 46 7 32 V11 Z"
          fill={`url(#${gold})`}
          stroke="#3a161d"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M32 9 L51 15 V31 C51 42 43 49 32 54 C21 49 13 42 13 31 V15 Z"
          fill={`url(#${red})`}
          stroke="#f5e6cd"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        {/* star crest */}
        <path
          d="M32 14 l2.4 6.6 7 .4 -5.4 4.6 1.8 6.8 -5.8 -3.8 -5.8 3.8 1.8 -6.8 -5.4 -4.6 7 -0.4z"
          fill="#fbe3ad"
          opacity="0.95"
        />
      </svg>
      <Icon className="la-medal-glyph" />
    </span>
  );
}
