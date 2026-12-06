import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  Keyboard,
  Mic,
  Pause,
  PhoneCall,
  Play,
  ShieldAlert,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { AssistantOrb } from "@/components/assistant/AssistantOrb";
import { useSpeech } from "@/hooks/useSpeech";
import { useEmergencySession } from "@/hooks/useEmergencySession";
import { useI18n } from "@/i18n";
import { askAssistant, assistantStatus, type AssistantReply } from "@/lib/assistant.functions";
import { answerFromLibrary, type AssistantAnswer, type PersonalContext } from "@/lib/knowledge";
import { classifyEmergency } from "@/lib/triage";
import {
  INITIAL_VOICE_UI,
  applyVoiceUiEvent,
  orbPhase,
  type VoicePhase,
} from "@/lib/assistantUiState";
import { answerExcerpt, voiceErrorKey, voiceErrorKind } from "@/lib/assistantVoiceCopy";
import { dialHref, recommendedHelplines } from "@/lib/emergencyDirectory";
import { startSos } from "@/lib/store";
import { EMERGENCY_DIRECTORY } from "@/data/emergencyDirectory";
import { guideById, type Guide } from "@/lib/firstAid";
import type { TriageLevel } from "@/lib/triage";
import type { HealthSource } from "@/data/health-sources";

interface Turn {
  id: number;
  role: "user" | "assistant";
  text: string;
  level?: TriageLevel;
  provider?: "library" | "model";
  sources?: HealthSource[];
  question?: string;
}

const EMPTY_HISTORY: PersonalContext = {
  signedIn: false,
  age: null,
  contacts: [],
  incidents: [],
};

const TRIAGE_KEYS = ["chat.triage0", "chat.triage1", "chat.triage2", "chat.triage3"] as const;

/** The 112 entry, used only for its published digits. */
const ERSS = EMERGENCY_DIRECTORY.find((entry) => entry.id === "erss-112");

interface Props {
  /** From `?guide=`, validated by the route. Renders the guide over the orb. */
  guideId?: string;
  /** Hide the sheet; the route clears the search parameter. */
  onCloseGuide: () => void;
}

export function AssistantVoiceScreen({ guideId, onCloseGuide }: Props) {
  const { t, locale, tag, formatDateTime, setLanguage, locales } = useI18n();
  const navigate = useNavigate();
  const ask = useServerFn(askAssistant);
  const statusFn = useServerFn(assistantStatus);
  const speech = useSpeech(tag);
  const emergencySession = useEmergencySession();
  const startingEmergency = useRef(emergencySession.active);
  const [ui, dispatch] = useReducer(applyVoiceUiEvent, INITIAL_VOICE_UI, (base) =>
    startingEmergency.current ? { ...base, emergency: true } : base,
  );
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [textOpen, setTextOpen] = useState(false);
  const [speechOn, setSpeechOn] = useState(true);
  const [showLog, setShowLog] = useState(false);
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine !== false,
  );
  const [model, setModel] = useState<{ configured: boolean; provider: string | null } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const requestSeq = useRef(0);
  const activeRequest = useRef(0);
  const turnSeq = useRef(0);
  const lastHeard = useRef<{ text: string; at: number } | null>(null);
  const seenVoiceError = useRef<string | null>(null);
  const logEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  /* ---------- real connection + provider status ---------- */

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  useEffect(() => {
    let active = true;
    statusFn()
      .then((result) => {
        if (active) setModel({ configured: result.modelConfigured, provider: result.providerName });
      })
      .catch(() => {
        if (active) setModel({ configured: false, provider: null });
      });
    return () => {
      active = false;
    };
  }, [statusFn]);

  /* ---------- the orb follows real capture, not a timer ---------- */

  useEffect(() => {
    dispatch({ type: speech.listening ? "listen-start" : "listen-stop" });
  }, [speech.listening]);

  // A microphone or transcription failure is a typed state, so the screen can
  // show the exact reason and keep a retry beside it.
  useEffect(() => {
    if (!speech.error) {
      seenVoiceError.current = null;
      return;
    }
    if (seenVoiceError.current === speech.error) return;
    seenVoiceError.current = speech.error;
    dispatch({
      type: "fail",
      error: voiceErrorKind(speech.error) ?? "unknown",
      requestId: activeRequest.current || undefined,
    });
  }, [speech.error]);

  useEffect(() => {
    if (!showLog) return;
    logEnd.current?.scrollIntoView({ block: "nearest" });
  }, [showLog, turns, ui.phase]);

  const lastAssistant = [...turns].reverse().find((turn) => turn.role === "assistant");
  const lastUser = [...turns].reverse().find((turn) => turn.role === "user");
  const displayPhase: VoicePhase =
    speech.transcribing && !ui.emergency ? "processing" : orbPhase(ui);
  const busy = ui.phase === "processing" || speech.transcribing;

  const speak = useCallback(
    (answer: AssistantAnswer) => {
      if (!speech.supported.tts) return;
      speech.speak(answer.text, () => dispatch({ type: "speak-end" }), {
        lang: answer.languageFallback ? "en-IN" : tag,
        onStart: () => dispatch({ type: "speak-start" }),
      });
    },
    [speech, tag],
  );

  const acceptAnswer = useCallback(
    (requestId: number, answer: AssistantAnswer, question: string) => {
      if (activeRequest.current !== requestId) return;
      activeRequest.current = 0;
      turnSeq.current += 1;
      setTurns((list) => [
        ...list,
        {
          id: turnSeq.current,
          role: "assistant",
          text: answer.text,
          level: answer.triage.level,
          provider: answer.provider,
          sources: answer.sources,
          question,
        },
      ]);
      emergencySession.signal(answer.triage.level);
      dispatch({ type: "answer", requestId, level: answer.triage.level });
      if (answer.triage.level >= 2) setSpeechOn(true);
      if (speechOn || answer.triage.level >= 2) speak(answer);
    },
    [emergencySession, speak, speechOn],
  );

  const offlineAnswer = useCallback(
    (question: string): AssistantAnswer => {
      const triage = classifyEmergency(question);
      const local = answerFromLibrary(question, EMPTY_HISTORY, {
        formatTime: (value) => formatDateTime(value),
        language: locale,
        languageName: locale,
        triage,
      });
      return {
        ...local,
        limitation: [local.limitation, t("chat.offlineAnswer")].filter(Boolean).join(" "),
      };
    },
    [formatDateTime, locale, t],
  );

  const send = useCallback(
    async (raw: string) => {
      const question = raw.trim();
      if (!question || busy) return;
      if (speech.speaking) {
        speech.stopSpeaking();
        dispatch({ type: "speak-end" });
      }
      setDraft("");
      setTextOpen(false);
      setNotice(null);
      speech.clearError();
      dispatch({ type: "dismiss-error" });
      turnSeq.current += 1;
      setTurns((list) => [...list, { id: turnSeq.current, role: "user", text: question }]);

      const requestId = ++requestSeq.current;
      activeRequest.current = requestId;
      dispatch({ type: "request", requestId });

      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        acceptAnswer(requestId, offlineAnswer(question), question);
        setNotice(t("chat.offlineAnswer"));
        return;
      }

      const history = turns.slice(-6).map((turn) => ({
        role: turn.role,
        text: turn.role === "user" ? turn.text : (turn.question ?? turn.text),
      }));
      try {
        const reply: AssistantReply = await ask({
          data: {
            question,
            locale,
            answerLocale: locale,
            useLibrary: true,
            history,
            device: undefined,
          },
        });
        if (activeRequest.current !== requestId) return;
        setModel({ configured: reply.modelConfigured, provider: reply.providerName });
        acceptAnswer(requestId, reply.answer, question);
      } catch {
        // A failed request is answered from stored guidance, and the notice says
        // which of the two happened. It never shows an invented model answer.
        if (activeRequest.current !== requestId) return;
        acceptAnswer(requestId, offlineAnswer(question), question);
        setNotice(t("chat.offlineAnswer"));
      }
    },
    [acceptAnswer, ask, busy, locale, offlineAnswer, speech, t, turns],
  );

  const startListening = useCallback(() => {
    if (busy) return;
    if (speech.speaking) {
      speech.stopSpeaking();
      dispatch({ type: "speak-end" });
    }
    speech.clearError();
    dispatch({ type: "dismiss-error" });
    setTextOpen(false);
    speech.listen(
      (heard) => {
        const text = heard.trim();
        if (!text) return;
        const now = Date.now();
        // Live recognition can report the same final twice (onresult then
        // onend). One voice turn must never become two messages.
        if (lastHeard.current?.text === text && now - lastHeard.current.at < 2500) return;
        lastHeard.current = { text, at: now };
        setDraft(text);
        void send(text);
      },
      { lang: tag },
    );
  }, [busy, dispatch, send, speech, tag]);

  const onMic = () => {
    if (speech.transcribing) return;
    if (speech.listening || speech.recording) {
      speech.stopListening();
      return;
    }
    if (ui.phase === "speaking" || speech.speaking) {
      speech.stopSpeaking();
      dispatch({ type: "speak-end" });
    }
    startListening();
  };

  const markSafe = () => {
    speech.stopSpeaking();
    emergencySession.markSafe();
    dispatch({ type: "safe" });
    setNotice(null);
  };

  const beginSos = () => {
    speech.stopSpeaking();
    dispatch({ type: "speak-end" });
    startSos();
    emergencySession.startSos(false);
    void navigate({ to: "/emergency" });
  };

  const endConversation = () => {
    speech.cancelListening();
    speech.stopSpeaking();
    void navigate({ to: "/" });
  };

  const editLast = () => {
    if (!lastUser) return;
    setDraft(lastUser.text);
    setTextOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  /* ---------- copy ---------- */

  const errorCopy = speech.error ? t(voiceErrorKey(speech.error) ?? "chat.voiceFailed") : null;
  const errorKind = ui.error ?? voiceErrorKind(speech.error ?? null);
  // Offering "Try again" when the browser has no speech input or no
  // transcription provider is configured would be an action that cannot work.
  const errorCanRetry =
    errorKind !== "transcription-unconfigured" && errorKind !== "speech-unsupported";

  const phaseLabel = (() => {
    switch (displayPhase) {
      case "listening":
        return speech.recording ? t("chat.recording") : t("av.listening");
      case "processing":
        return speech.transcribing ? t("chat.transcribing") : t("av.processing");
      case "speaking":
        return t("av.speaking");
      case "emergency":
        return t("av.emergency");
      case "error":
        return t("av.error");
      default:
        return t("av.idle");
    }
  })();

  const line = (() => {
    if (displayPhase === "listening") return speech.interim || t("av.listeningHint");
    if (displayPhase === "processing") return t("av.processingHint");
    if (displayPhase === "speaking")
      return lastAssistant ? answerExcerpt(lastAssistant.text, 180) : t("av.speakingHint");
    if (displayPhase === "error") return errorCanRetry ? t("av.errorHint") : t("av.errorHintType");
    if (displayPhase === "emergency") return t("av.emergencyHint");
    return lastAssistant ? answerExcerpt(lastAssistant.text) : t("av.idleHint");
  })();

  const showEmergency = ui.emergency;
  const micActive = speech.listening || speech.recording;
  const micDisabled = busy || (!speech.supported.stt && !speech.serverStt);

  // Situation-specific verified numbers come from the deterministic directory
  // mapping, never from model text. 112 is already the fixed first control.
  const helplines = (() => {
    if (!lastAssistant?.question) return [];
    const triage = classifyEmergency(lastAssistant.question);
    return recommendedHelplines(triage, lastAssistant.question)
      .filter((entry) => entry.id !== "erss-112")
      .slice(0, 2);
  })();

  const guide: Guide | null = guideId ? (guideById(guideId) ?? null) : null;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="av-screen"
      data-state={displayPhase}
      data-typing={textOpen && !showLog && !guide ? "true" : "false"}
      data-answer={lastAssistant ? "true" : "false"}
    >
      <header className="av-header">
        <button
          type="button"
          className="av-close"
          onClick={endConversation}
          aria-label={t("av.end")}
        >
          <X className="size-5" aria-hidden="true" />
          <span className="av-close-label">{t("av.close")}</span>
        </button>
        <div className="av-brand">
          <BrandMark size={32} />
          <div className="av-brand-text">
            <p className="av-eyebrow">Lifeline</p>
            <h1 className="av-title">{t("av.title")}</h1>
            <p className="av-conn" data-online={online ? "true" : "false"}>
              <span className="av-conn-dot" aria-hidden="true" />
              {online ? t("av.statusOnline") : t("av.statusOffline")}
            </p>
          </div>
        </div>
        <label className="av-lang">
          <span className="sr-only">{t("chat.languageOverride")}</span>
          <select
            value={locale}
            onChange={(event) => setLanguage(event.target.value as typeof locale)}
            className="av-lang-select"
          >
            {locales.map((entry) => (
              <option key={entry.code} value={entry.code}>
                {entry.nativeName}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className="av-stage" aria-hidden={guide ? true : undefined}>
        <AssistantOrb
          phase={displayPhase}
          level={speech.level}
          activity={micActive ? speech.activity : speech.beat}
          label={phaseLabel}
        />
        <p className="av-phase" role="status" aria-live="polite">
          {phaseLabel}
        </p>
        <p
          className={
            displayPhase === "idle" && !lastAssistant ? "av-line av-line--muted" : "av-line"
          }
        >
          {line}
        </p>

        {(displayPhase === "error" || (speech.error && displayPhase === "emergency")) && (
          <div className="av-error" role="alert">
            <span>{errorCopy}</span>
            {errorCanRetry && (
              <button type="button" className="av-retry" onClick={startListening}>
                {t("av.retry")}
              </button>
            )}
            <button
              type="button"
              className="av-text-toggle"
              onClick={() => {
                dispatch({ type: "dismiss-error" });
                setTextOpen(true);
                window.setTimeout(() => inputRef.current?.focus(), 40);
              }}
            >
              {t("av.type")}
            </button>
          </div>
        )}

        {notice && displayPhase !== "error" && (
          <p className="av-hint" role="status">
            {notice}
          </p>
        )}
      </div>

      <div className="av-transcript">
        {lastAssistant && !showLog ? (
          <div className="av-last">
            <span className="av-last-label">
              {lastAssistant.provider === "model" ? t("av.answer") : t("av.answerStored")}
            </span>
            {lastAssistant.question && (
              <p className="av-last-question">“{answerExcerpt(lastAssistant.question, 120)}”</p>
            )}
            <p className="av-last-text">{answerExcerpt(lastAssistant.text, 320)}</p>
            <div className="av-last-actions">
              <button type="button" className="av-link-button" onClick={() => setShowLog(true)}>
                {t("av.openTranscript")}
              </button>
              {speech.supported.tts && (
                <button
                  type="button"
                  className="av-link-button"
                  onClick={() => {
                    if (speech.speaking) {
                      speech.stopSpeaking();
                      dispatch({ type: "speak-end" });
                      return;
                    }
                    speech.speak(lastAssistant.text, () => dispatch({ type: "speak-end" }), {
                      lang: lastAssistant.text.match(/[\u0900-\u097F]/) ? tag : "en-IN",
                      onStart: () => dispatch({ type: "speak-start" }),
                    });
                  }}
                >
                  {speech.speaking ? t("av.stopReading") : t("av.readAloud")}
                </button>
              )}
            </div>
            {helplines.length > 0 && (
              <p className="av-saath">
                <span>{t("av.alsoRelevant")}</span>
                {helplines.map((entry) => (
                  <a
                    key={entry.id}
                    href={dialHref(entry)}
                    aria-label={locale === "hi" ? entry.name.hi : entry.name.en}
                    onClick={() => emergencySession.dialPrompted()}
                  >
                    {entry.name[locale === "hi" ? "hi" : "en"]}
                  </a>
                ))}
              </p>
            )}
          </div>
        ) : null}
      </div>

      <footer className="av-controls">
        <div className="av-danger">
          <a
            className="av-danger-link"
            data-primary="true"
            href={ERSS ? dialHref(ERSS) : "tel:112"}
            onClick={() => emergencySession.dialPrompted()}
          >
            <PhoneCall className="size-4" aria-hidden="true" />
            {t("av.call112")}
          </a>
          <button type="button" className="av-danger-button" onClick={beginSos}>
            <ShieldAlert className="size-4" aria-hidden="true" />
            {t("av.sos")}
          </button>
          <Link className="av-danger-link" to="/saath">
            {t("av.saath")}
          </Link>
          {showEmergency && (
            <button type="button" className="av-danger-button av-danger-safe" onClick={markSafe}>
              {t("chat.imSafe")}
            </button>
          )}
        </div>

        {textOpen && (
          <form
            className="av-composer"
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft);
            }}
          >
            <label className="sr-only" htmlFor="av-draft">
              {t("av.typePlaceholder")}
            </label>
            <textarea
              id="av-draft"
              ref={inputRef}
              className="av-input"
              rows={2}
              maxLength={1200}
              value={draft}
              placeholder={t("av.typePlaceholder")}
              onChange={(event) => setDraft(event.target.value)}
            />
            <div className="av-composer-row">
              <button type="submit" className="av-send" disabled={!draft.trim() || busy}>
                {t("chat.send")}
              </button>
            </div>
          </form>
        )}

        <div className="av-main">
          <button
            type="button"
            className="av-side"
            aria-pressed={textOpen}
            aria-label={t("av.type")}
            title={t("av.type")}
            onClick={() => {
              setTextOpen((open) => !open);
              window.setTimeout(() => {
                if (!textOpen) inputRef.current?.focus();
              }, 40);
            }}
          >
            <Keyboard className="size-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="av-mic"
            data-active={micActive ? "true" : "false"}
            data-state={displayPhase}
            aria-label={micActive ? t("chat.voiceStopListening") : t("av.micStart")}
            aria-pressed={micActive}
            disabled={micDisabled}
            onClick={onMic}
          >
            {micActive ? (
              <Square className="size-6" aria-hidden="true" />
            ) : (
              <Mic className="size-7" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="av-side"
            aria-pressed={speechOn}
            aria-label={speechOn ? t("av.mute") : t("av.unmute")}
            title={speechOn ? t("av.mute") : t("av.unmute")}
            disabled={!speech.supported.tts}
            onClick={() => {
              if (speechOn) {
                speech.stopSpeaking();
                dispatch({ type: "speak-end" });
              }
              setSpeechOn((value) => !value);
            }}
          >
            {speechOn ? (
              <Volume2 className="size-5" aria-hidden="true" />
            ) : (
              <VolumeX className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {speech.speaking && (
          <div className="av-main" role="group" aria-label={t("av.speaking")}>
            <button
              type="button"
              className="av-side"
              aria-label={speech.paused ? t("av.resume") : t("av.pause")}
              title={speech.paused ? t("av.resume") : t("av.pause")}
              onClick={() => (speech.paused ? speech.resumeSpeaking() : speech.pauseSpeaking())}
            >
              {speech.paused ? (
                <Play className="size-5" aria-hidden="true" />
              ) : (
                <Pause className="size-5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="av-side"
              aria-label={t("chat.voiceStop")}
              title={t("chat.voiceStop")}
              onClick={() => {
                speech.stopSpeaking();
                dispatch({ type: "speak-end" });
              }}
            >
              <Square className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className="av-text-toggle" onClick={editLast}>
              {t("av.editHeard")}
            </button>
          </div>
        )}

        {displayPhase !== "error" && (
          <p className="av-hint">
            {!speech.supported.stt
              ? t("chat.voiceUnsupportedInput")
              : speech.transcribing
                ? t("chat.transcribing")
                : t("av.voiceHint")}
          </p>
        )}
      </footer>

      {showLog && (
        <section className="av-sheet" aria-label={t("av.transcript")}>
          <div className="av-sheet-head">
            <h2>{t("av.transcript")}</h2>
            <button
              type="button"
              className="av-close av-sheet-close"
              onClick={() => setShowLog(false)}
              aria-label={t("av.closeTranscript")}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          {turns.length === 0 ? (
            <p className="av-hint">{t("av.emptyTranscript")}</p>
          ) : (
            <ol className="av-log">
              {turns.map((turn) => (
                <li key={turn.id} className="av-turn" data-role={turn.role}>
                  <span className="av-turn-meta">
                    {turn.role === "user" ? t("av.youSaid") : t("av.answer")}
                    {turn.role === "assistant" && turn.level
                      ? ` · ${t(TRIAGE_KEYS[turn.level])}`
                      : ""}
                  </span>
                  <p className="av-turn-text" lang={turn.role === "user" ? undefined : "en-IN"}>
                    {turn.text}
                  </p>
                  {turn.role === "assistant" && turn.sources?.length ? (
                    <p className="av-sources" lang="en-IN">
                      {turn.sources.slice(0, 3).map((source) => (
                        <a key={source.id} href={source.url} target="_blank" rel="noreferrer">
                          {source.title}
                        </a>
                      ))}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
          <div ref={logEnd} />
          <p className="av-hint">
            {model?.configured
              ? t("av.modelConfigured", { provider: model.provider ?? "AI" })
              : t("av.modelMissing")}
          </p>
          <p className="av-hint">{t("chat.disclaimer")}</p>
          <div className="av-sheet-head">
            <button
              type="button"
              className="av-text-toggle"
              onClick={editLast}
              disabled={!lastUser}
            >
              {t("av.editHeard")}
            </button>
            <Link className="av-link-button ms-auto" to="/terms">
              {t("av.glossary")}
            </Link>
          </div>
        </section>
      )}

      {guide && (
        <section className="av-sheet" aria-labelledby="av-guide-title">
          <div className="av-sheet-head">
            <button
              type="button"
              className="av-close"
              onClick={onCloseGuide}
              aria-label={t("av.backToVoice")}
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
            <h2>{t("av.guideTitle")}</h2>
            <button
              type="button"
              className="av-close av-sheet-close"
              onClick={onCloseGuide}
              aria-label={t("av.closeGuide")}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <article className="av-guide">
            <h2 id="av-guide-title" lang="en-IN">
              {guide.title}
            </h2>
            <p className="av-guide-note" lang="en-IN">
              Draft v2026.11-rc1 · Adult lay-rescuer information · Clinical review pending. Follow
              your local emergency operator.
            </p>
            <p className="av-guide-intro" lang="en-IN">
              {guide.intro}
            </p>
            <ol className="av-guide-steps" lang="en-IN">
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {guide.avoid?.map((item) => (
              <p key={item} className="av-guide-avoid" lang="en-IN">
                {item}
              </p>
            ))}
            <div className="av-guide-actions">
              <button
                type="button"
                className="av-danger-button"
                disabled={!speech.supported.tts}
                onClick={() => {
                  const spoken = speech.speaking
                    ? null
                    : [guide.title, guide.intro, ...guide.steps, ...(guide.avoid ?? [])].join(". ");
                  if (spoken) {
                    speech.speak(spoken, () => dispatch({ type: "speak-end" }), {
                      lang: "en-IN",
                      onStart: () => dispatch({ type: "speak-start" }),
                    });
                  } else {
                    speech.stopSpeaking();
                    dispatch({ type: "speak-end" });
                  }
                }}
              >
                {speech.speaking ? t("av.stopReading") : t("av.readAloud")}
              </button>
              <button
                type="button"
                className="av-danger-button av-danger-safe"
                onClick={onCloseGuide}
              >
                <Sparkles className="size-4" aria-hidden="true" />
                {t("av.backToVoice")}
              </button>
            </div>
            {!speech.supported.tts && <p className="av-guide-note">{t("chat.voiceUnavailable")}</p>}
          </article>
        </section>
      )}
    </main>
  );
}
