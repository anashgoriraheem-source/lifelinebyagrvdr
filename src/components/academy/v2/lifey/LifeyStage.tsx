/**
 * The Academy character stage.
 *
 * One provider sits above the whole Academy and owns the single running
 * reaction, so every Lifey instance on the page shows the same thing and two
 * screens cannot animate it at once. Screens raise events with `useLifeyCue()`
 * and never touch the character directly; the provider applies the engine's
 * priority/cooldown rules and clears the reaction when its time is up.
 *
 * `tone="instructional"` is used for emergency-preparedness surfaces: cues are
 * still raised, but the engine swaps playful reactions for calm ones.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { nextStage, reactionRemaining, type LifeyCue, type LifeyReaction, type StageState } from "./engine";

const SEEN_KEY = "lifeline:academy:seen";
const RETURN_AFTER_MS = 30 * 60_000;

export type LifeyTone = "academy" | "instructional";

export interface LifeyStageValue {
  reaction: LifeyReaction | null;
  tone: LifeyTone;
  emit: (cue: LifeyCue) => void;
  dismiss: () => void;
}

const LifeyStageContext = createContext<LifeyStageValue | null>(null);

const noop = () => undefined;

function readSeen(): number {
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function markSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch {
    // Storage can be unavailable (private mode, quota). The greeting still runs.
  }
}

export function LifeyStageProvider({ tone = "academy", children }: { tone?: LifeyTone; children: ReactNode }) {
  const [stage, setStage] = useState<StageState>({ reaction: null, startedAt: 0 });
  const calmRef = useRef(tone === "instructional");
  calmRef.current = tone === "instructional";
  const variantRef = useRef(0);
  const greetedRef = useRef(false);

  const emit = useCallback((cue: LifeyCue) => {
    const now = Date.now();
    setStage((previous) => {
      const next = nextStage(previous, cue, now, { calm: calmRef.current, index: variantRef.current });
      if (next === previous) return previous;
      if (cue === "correct" || cue === "incorrect" || cue === "tap") variantRef.current += 1;
      return next;
    });
  }, []);

  const dismiss = useCallback(() => setStage({ reaction: null, startedAt: 0 }), []);

  // Clear the reaction when its own duration is over.
  useEffect(() => {
    if (!stage.reaction) return;
    const timer = window.setTimeout(() => setStage({ reaction: null, startedAt: 0 }), reactionRemaining(stage, Date.now()));
    return () => window.clearTimeout(timer);
  }, [stage]);

  // Entrance, or a contextual welcome when the learner has been away.
  useEffect(() => {
    if (greetedRef.current) return;
    greetedRef.current = true;
    const last = readSeen();
    const returning = last > 0 && Date.now() - last > RETURN_AFTER_MS;
    emit(returning ? "return" : "enter");
    const leave = () => markSeen();
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      markSeen();
    };
  }, [emit]);

  const value = useMemo<LifeyStageValue>(
    () => ({ reaction: stage.reaction, tone, emit, dismiss }),
    [stage.reaction, tone, emit, dismiss],
  );

  return <LifeyStageContext.Provider value={value}>{children}</LifeyStageContext.Provider>;
}

/** The stage, or null when a Lifey is rendered outside the Academy. */
export function useLifeyStage(): LifeyStageValue | null {
  return useContext(LifeyStageContext);
}

/** Raise a character cue from any Academy screen; a no-op outside the stage. */
export function useLifeyCue(): (cue: LifeyCue) => void {
  const stage = useContext(LifeyStageContext);
  return stage?.emit ?? noop;
}
