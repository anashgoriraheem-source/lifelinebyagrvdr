import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { transcribeVoice, voiceCapabilities } from "@/lib/voice.functions";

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

export type VoiceError =
  | "denied"
  | "no-microphone"
  | "no-speech"
  | "network"
  | "unsupported"
  | "insecure"
  | "too-short"
  | "unconfigured"
  | "transcribe-failed"
  | "failed";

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

function mediaRecordingSupported() {
  return (
    typeof navigator !== "undefined" &&
    typeof window !== "undefined" &&
    typeof MediaRecorder !== "undefined" &&
    typeof navigator.mediaDevices?.getUserMedia === "function"
  );
}

function preferredMime() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const mime of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]) {
    if (MediaRecorder.isTypeSupported?.(mime)) return mime;
  }
  return "";
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read-failed"));
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.readAsDataURL(blob);
  });
}

export function useSpeech(lang = "en-IN") {
  const [supported, setSupported] = useState({ tts: false, stt: false });
  const [listening, setListening] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [serverStt, setServerStt] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<VoiceError | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const recRef = useRef<Recognition | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startedAtRef = useRef(0);
  const finalRef = useRef("");
  // True only for an explicit cancellation, not for "stop and transcribe".
  const cancelledRef = useRef(false);
  const mountedRef = useRef(true);
  const capabilities = useServerFn(voiceCapabilities);
  const transcribe = useServerFn(transcribeVoice);

  useEffect(() => {
    mountedRef.current = true;
    setSupported({
      tts: "speechSynthesis" in window,
      stt: !!getRecognitionCtor() || mediaRecordingSupported(),
    });
    const load = () => setVoices(window.speechSynthesis ? window.speechSynthesis.getVoices() : []);
    load();
    window.speechSynthesis?.addEventListener?.("voiceschanged", load);
    let active = true;
    capabilities()
      .then((result) => {
        if (active) setServerStt(result.serverTranscription);
      })
      .catch(() => {
        if (active) setServerStt(false);
      });
    return () => {
      active = false;
      mountedRef.current = false;
      cancelledRef.current = true;
      recRef.current?.abort?.();
      recRef.current?.stop();
      recorderRef.current?.state !== "inactive" && recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      window.speechSynthesis?.removeEventListener?.("voiceschanged", load);
      window.speechSynthesis?.cancel();
    };
  }, [capabilities]);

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

  const startRecorder = useCallback(
    async (onFinal: (text: string) => void, opts?: { lang?: string }) => {
      if (!mediaRecordingSupported()) {
        setError("unsupported");
        return;
      }
      if (!serverStt) {
        // The browser can record, but nothing on this deployment can turn the
        // audio into text. Say exactly that instead of showing a fake transcript.
        setError("unconfigured");
        return;
      }
      if (typeof window !== "undefined" && window.isSecureContext === false) {
        setError("insecure");
        return;
      }
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
      } catch (failure) {
        const name = failure instanceof DOMException ? failure.name : "";
        setError(
          name === "NotAllowedError" || name === "SecurityError"
            ? "denied"
            : name === "NotFoundError" || name === "NotReadableError"
              ? "no-microphone"
              : "failed",
        );
        return;
      }
      if (!mountedRef.current || cancelledRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const mime = preferredMime();
      let recorder: MediaRecorder;
      try {
        recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch {
        stream.getTracks().forEach((track) => track.stop());
        setError("unsupported");
        return;
      }
      recRef.current?.abort?.();
      recRef.current?.stop();
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      cancelledRef.current = false;
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setRecording(false);
        setListening(false);
        setError("failed");
      };
      recorder.onstop = async () => {
        const durationMs = Date.now() - startedAtRef.current;
        const type = recorder.mimeType || mime || "audio/webm";
        recorderRef.current = null;
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setRecording(false);
        setListening(false);
        if (cancelledRef.current || !mountedRef.current) return;
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];
        if (blob.size < 600 || durationMs < 450) {
          setError("too-short");
          return;
        }
        setTranscribing(true);
        try {
          const audioDataUrl = await blobToDataUrl(blob);
          const result = await transcribe({
            data: { audioDataUrl, language: opts?.lang ?? lang, durationMs },
          });
          if (!mountedRef.current) return;
          if (result.ok && result.text.trim()) {
            onFinal(result.text.trim());
            setError(null);
          } else {
            setError(result.ok ? "no-speech" : "transcribe-failed");
          }
        } catch {
          if (mountedRef.current) setError("transcribe-failed");
        } finally {
          if (mountedRef.current) setTranscribing(false);
        }
      };
      try {
        recorder.start(250);
        setRecording(true);
        setListening(true);
        setInterim("");
        setError(null);
      } catch {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setError("failed");
      }
    },
    [lang, serverStt, transcribe],
  );

  /**
   * Start microphone capture. Live browser recognition is used where it exists;
   * otherwise the recording is sent to the server's configured speech-to-text
   * provider. Text is returned in editable chunks. Every failure is typed.
   */
  const listen = useCallback(
    (onFinal: (text: string) => void, opts?: { lang?: string; continuous?: boolean }) => {
      if (recording || transcribing) return;
      const Ctor = getRecognitionCtor();
      if (!Ctor) {
        void startRecorder(onFinal, opts);
        return;
      }
      window.speechSynthesis?.cancel();
      cancelledRef.current = false;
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
        if (!cancelledRef.current && finalRef.current) onFinal(finalRef.current);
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
    [lang, recording, transcribing, startRecorder],
  );

  const stopListening = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      // A normal stop: onstop sends the audio for transcription.
      cancelledRef.current = false;
      setListening(false);
      recorder.stop();
      return;
    }
    cancelledRef.current = true;
    recRef.current?.stop();
    setListening(false);
    setInterim("");
  }, []);

  const cancelListening = useCallback(() => {
    cancelledRef.current = true;
    recRef.current?.abort?.();
    recRef.current?.stop();
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
    setListening(false);
    setRecording(false);
    setTranscribing(false);
    setInterim("");
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    supported,
    listening,
    recording,
    transcribing,
    serverStt,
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
    cancelListening,
    clearError,
  };
}
