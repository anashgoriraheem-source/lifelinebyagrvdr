import type { ReactNode } from "react";

/**
 * A circular progress ring. The arc is driven by real values the caller passes
 * in (never a decorative sample) and animates once on mount / value change.
 * The percentage is also announced through the progressbar role.
 */

interface Props {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  tone?: "gold" | "crimson" | "green";
  label: string;
  children?: ReactNode;
  className?: string;
}

export function ProgressRing({
  value,
  max = 100,
  size = 168,
  stroke = 12,
  tone = "gold",
  label,
  children,
  className,
}: Props) {
  const percent = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);

  return (
    <div
      className={`la-ring${className ? ` ${className}` : ""}`}
      data-tone={tone}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
        <circle className="la-ring-track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} fill="none" />
        <circle
          className="la-ring-arc"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="la-ring-center">{children ?? <strong>{percent}%</strong>}</div>
    </div>
  );
}
