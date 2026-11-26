import { useCallback, useEffect, useRef, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { useApp } from "@/hooks/useApp";
import { startSos } from "@/lib/store";

const HOLD_MS = 1600;
const RING = 2 * Math.PI * 96;

/**
 * Press-and-hold SOS control.
 *
 * A single tap does nothing: the button must be held for 1.6 seconds, with a
 * visible ring filling as it goes. Releasing early cancels. Keyboard users get
 * the same behaviour from Space/Enter (keydown starts, keyup cancels), so the
 * protection is not touch-only.
 */
export function PressHoldSos({ compact = false }: { compact?: boolean }) {
  const testMode = useApp((s) => s.emergencyTestMode);
  const active = useApp((s) => s.sos);
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const frame = useRef<number | null>(null);
  const startedAt = useRef<number | null>(null);
  const fired = useRef(false);

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    startedAt.current = null;
    fired.current = false;
    setHolding(false);
    setProgress(0);
  }, []);

  const tick = useCallback(() => {
    if (startedAt.current === null) return;
    const ratio = Math.min(1, (performance.now() - startedAt.current) / HOLD_MS);
    setProgress(ratio);
    if (ratio >= 1) {
      if (!fired.current) {
        fired.current = true;
        navigator.vibrate?.([40, 40, 120]);
        startSos();
      }
      stop();
      return;
    }
    frame.current = requestAnimationFrame(tick);
  }, [stop]);

  const begin = useCallback(() => {
    if (startedAt.current !== null) return;
    startedAt.current = performance.now();
    fired.current = false;
    setHolding(true);
    frame.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => stop, [stop]);

  if (active && (active.phase === "countdown" || active.phase === "calling")) {
    return (
      <div className={`ll-sos-hold ll-sos-hold--live ${compact ? "is-compact" : ""}`}>
        <span className="ll-sos-hold-live">
          <ShieldAlert aria-hidden="true" /> SOS session is running
        </span>
      </div>
    );
  }

  return (
    <div className={`ll-sos-hold ${compact ? "is-compact" : ""}`}>
      <button
        type="button"
        className={`ll-sos-button ${holding ? "is-holding" : ""}`}
        aria-label="Press and hold to start the SOS countdown"
        aria-describedby="ll-sos-hold-help"
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          begin();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            begin();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") stop();
        }}
        onBlur={stop}
      >
        <svg className="ll-sos-button-ring" viewBox="0 0 208 208" aria-hidden="true">
          <circle className="ll-sos-button-track" cx="104" cy="104" r="96" />
          <circle
            className="ll-sos-button-progress"
            cx="104"
            cy="104"
            r="96"
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - progress)}
          />
        </svg>
        <span className="ll-sos-button-face">
          <ShieldAlert aria-hidden="true" />
          <span className="ll-sos-button-word">SOS</span>
          <span className="ll-sos-button-sub">{holding ? "Keep holding…" : "Hold 1.6 s"}</span>
        </span>
      </button>
      <p id="ll-sos-hold-help" className="ll-sos-hold-help">
        Press and hold the button. Lifeline counts down, sounds the alarm, then calls your primary
        contact. A quick tap does nothing.
      </p>
      {testMode && (
        <p className="ll-sos-test-pill" role="note">
          Test mode is on — no real call will be placed.
        </p>
      )}
    </div>
  );
}
