import { memo } from "react";
import type { VoicePhase } from "@/lib/assistantUiState";

interface Props {
  /** The state the orb must show. Always derived from real app state. */
  phase: VoicePhase;
  /** Real microphone amplitude, 0–1. Stays 0 when no analyser is running. */
  level: number;
  /** Count of real audio events (interim transcripts or speech boundaries). */
  activity: number;
  /** Small label read by assistive technology; the visible label is beside it. */
  label: string;
}

/**
 * The Lifeline orb.
 *
 * Layered CSS only: no canvas, no WebGL, no new dependency. Each layer is
 * static artwork; the animation is switched by `data-state`, and the only
 * per-frame value is the measured microphone level on the transform. With
 * reduced motion the layers stay visible and simply stop moving.
 */
export const AssistantOrb = memo(function AssistantOrb({ phase, level, activity, label }: Props) {
  const clamped = Math.max(0, Math.min(1, level));
  return (
    <div
      className="av-orb-wrap"
      data-state={phase}
      data-testid="assistant-orb"
      role="img"
      aria-label={label}
    >
      <span className="av-orb-halo" aria-hidden="true" />
      <div className="av-orb" style={{ "--av-level": clamped.toFixed(3) } as React.CSSProperties}>
        <span className="av-orb-core" aria-hidden="true" />
        <span className="av-orb-sheen" aria-hidden="true" />
        <span className="av-orb-meridian" aria-hidden="true" />
        <span className="av-orb-meridian av-orb-meridian--b" aria-hidden="true" />
        {/* One flash per real audio event. A new key restarts the animation. */}
        {activity > 0 && (phase === "listening" || phase === "speaking") ? (
          <span className="av-orb-flash" key={activity} aria-hidden="true" />
        ) : null}
      </div>
      <span className="av-orb-ring" aria-hidden="true" />
    </div>
  );
});
