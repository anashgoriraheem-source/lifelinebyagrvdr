import { useCallback, useEffect, useRef, useState } from "react";

/* Web Speech API typings are not in lib.dom for recognition. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort?(): void;
  onresult:
    | ((e: {
        resultIndex: number;
        results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function getRecognitionCtor(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as
    (new () => Recognition) | null;
}

/** Turn a locale tag into the closest recognition language. */
function recognitionLanguage(lang: string) {
  if (lang.startsWith("hi")) return "hi-IN";
  if (lang.startsWith("pa")) return "pa-IN";
  if (lang.startsWith("ur")) return "ur-IN";
  return "en-IN";
}

export function useSpeech(lang = "en-IN") {
  const [supported, setSupported] = useState({ tts: false, stt: false });
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const recRef = useRef<Recognition | null>(null);
  const finalRef = useRef("");
  const stoppedRef = useRef(false);

  useEffect(() => {
    setSupported({ tts: "speechSynthesis" in window, stt: !!getRecognitionCtor() });
    const load = () => setVoices(window.speechSynthesis ? window.speechSynthesis.getVoices() : []);
    load();
    window.speechSynthesis?.addEventListener?.("voiceschanged", load);
    return () => {
      stoppedRef.current = true;
      recRef.current?.abort?.();
      recRef.current?.stop();
      window.speechSynthesis?.removeEventListener?.("voiceschanged", load);
      window.speechSynthesis?.cancel();
    };
  }, []);

  const speak = useCallback(
    (text: string, onEnd?: () => void, opts?: { lang?: string; voiceURI?: string }) => {
      if (!("speechSynthesis" in window)) return onEnd?.();
      window.speechSynthesis.cancel();
      setPaused(false);
      const spoken = text
        .replace(/https?:\/\/\S+/g, "map link")
        .replace(/[*_#>`]/g, "")
        .replace(/\n{2,}/g, ". ");
      const u = new SpeechSynthesisUtterance(spoken);
      const spokenLanguage =
        opts?.lang ??
        (/[\p{Script=Arabic}\p{Script=Devanagari}\p{Script=Gurmukhi}]/u.test(text)
          ? lang
          : "en-IN");
      u.lang = spokenLanguage;
      u.rate = 0.95;
      const all = window.speechSynthesis.getVoices();
      const voice =
        (opts?.voiceURI && all.find((v) => v.voiceURI === opts.voiceURI)) ||
        all.find((v) => v.lang === spokenLanguage) ||
        all.find((v) => v.lang.startsWith(spokenLanguage.split("-")[0])) ||
        all.find((v) => v.lang.startsWith("en"));
      if (voice) u.voice = voice;
      u.onstart = () => setSpeaking(true);
      u.onend = () => {
        setSpeaking(false);
        setPaused(false);
        onEnd?.();
      };
      u.onerror = () => {
        setSpeaking(false);
        setPaused(false);
      };
      window.speechSynthesis.speak(u);
    },
    [lang],
  );

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setPaused(false);
  }, []);

  const pauseSpeaking = useCallback(() => {
    if (!window.speechSynthesis?.speaking) return;
    window.speechSynthesis.pause();
    setPaused(true);
  }, []);

  const resumeSpeaking = useCallback(() => {
    if (!window.speechSynthesis?.paused) return;
    window.speechSynthesis.resume();
    setPaused(false);
  }, []);

  /**
   * Start microphone capture. Text is returned in final chunks so the composer
   * stays editable; a denied permission or a browser failure is reported as a
   * typed reason instead of being hidden. `continuous` is requested where the
   * browser supports it, and the person can always stop with `stopListening`.
   */
  const listen = useCallback(
    (onFinal: (text: string) => void, opts?: { lang?: string; continuous?: boolean }) => {
      const Ctor = getRecognitionCtor();
      if (!Ctor) {
        setError("unsupported");
        return;
      }
      window.speechSynthesis?.cancel();
      stoppedRef.current = false;
      finalRef.current = "";
      recRef.current?.abort?.();
      recRef.current?.stop();
      const rec = new Ctor();
      rec.lang = recognitionLanguage(opts?.lang ?? lang);
      rec.interimResults = true;
      rec.continuous = opts?.continuous ?? false;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        let live = "";
        let committed = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const result = e.results[i];
          const transcript = result[0]?.transcript ?? "";
          if (result.isFinal) committed += transcript;
          else live += transcript;
        }
        if (committed) {
          finalRef.current = `${finalRef.current} ${committed}`.trim();
          onFinal(finalRef.current);
        }
        setInterim(live.trim());
      };
      rec.onend = () => {
        setListening(false);
        setInterim("");
        if (!stoppedRef.current && finalRef.current) onFinal(finalRef.current);
      };
      rec.onerror = (e) => {
        setListening(false);
        setInterim("");
        if (e.error === "not-allowed" || e.error === "service-not-allowed") setError("denied");
        else if (e.error === "no-speech") setError("no-speech");
        else if (e.error === "audio-capture") setError("no-microphone");
        else if (e.error === "network") setError("network");
        else setError("failed");
      };
      recRef.current = rec;
      setListening(true);
      setError(null);
      try {
        rec.start();
      } catch {
        setListening(false);
        setError("failed");
      }
    },
    [lang],
  );

  const stopListening = useCallback(() => {
    stoppedRef.current = true;
    recRef.current?.stop();
    setListening(false);
    setInterim("");
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    supported,
    listening,
    speaking,
    paused,
    interim,
    error,
    voices,
    speak,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
    listen,
    stopListening,
    clearError,
  };
}
