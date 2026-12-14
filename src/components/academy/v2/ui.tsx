import type { ReactNode } from "react";
import type { Bi } from "@/data/academy";
import type { MasteryState } from "@/lib/academyAssessment";
import { t2, type A2Key } from "./copy";

export type Lang = "en" | "hi";

export function tx(lang: Lang, text: Bi): string {
  return text[lang];
}

export function T({ lang, pair }: { lang: Lang; pair: Bi }) {
  return <>{tx(lang, pair)}</>;
}

export function label(lang: Lang, key: A2Key): string {
  return t2(lang, key);
}

export function Bar({
  value,
  max = 100,
  tone = "gold",
  label,
}: {
  value: number;
  max?: number;
  tone?: "gold" | "green" | "red" | "blue";
  label?: string;
}) {
  const percent = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return (
    <div
      className="ac2-bar"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label}
      data-tone={tone}
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}

export function Stat({
  label: statLabel,
  value,
  hint,
  tone,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "gold" | "green" | "red" | "blue";
}) {
  return (
    <div className="ac2-stat" data-tone={tone}>
      <span className="ac2-stat-label">{statLabel}</span>
      <strong className="ac2-stat-value">{value}</strong>
      {hint && <span className="ac2-stat-hint">{hint}</span>}
    </div>
  );
}

export function Section({
  title,
  aside,
  children,
  id,
  tone,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  id?: string;
  tone?: "danger" | "calm";
}) {
  return (
    <section className="ac2-section" id={id} data-tone={tone}>
      <div className="ac2-section-head">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "green" | "red" | "amber" | "blue";
}) {
  return (
    <span className="ac2-chip" data-tone={tone}>
      {children}
    </span>
  );
}

const MASTERY_KEY: Record<MasteryState, A2Key> = {
  "not-started": "notStarted",
  learning: "learning",
  practised: "practised",
  mastered: "mastered",
};

export function MasteryChip({ lang, state }: { lang: Lang; state: MasteryState }) {
  const tone = state === "mastered" ? "green" : state === "practised" ? "gold" : state === "learning" ? "amber" : "neutral";
  return <Chip tone={tone}>{label(lang, MASTERY_KEY[state])}</Chip>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="ac2-empty">{children}</p>;
}

export function ReviewNote({ lang }: { lang: Lang }) {
  return (
    <p className="ac2-review-note">
      <strong>{label(lang, "reviewStatus")}.</strong> {label(lang, "reviewStatusBody")}
    </p>
  );
}

export function EmergencyBanner({ lang }: { lang: Lang }) {
  return (
    <div className="ac2-emergency" role="note">
      <div>
        <strong>{label(lang, "emergencyTitle")}</strong>
        <p>{label(lang, "emergencyBody")}</p>
      </div>
      <div className="ac2-emergency-actions">
        <a className="ac2-btn ac2-btn-danger" href="tel:112">
          {label(lang, "call112")}
        </a>
        <a className="ac2-btn" href="/emergency">
          {label(lang, "emergencyNow")}
        </a>
        <a className="ac2-btn" href="/guide">
          {label(lang, "firstAid")}
        </a>
      </div>
    </div>
  );
}
