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
  for (const mime of [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ]) {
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

/**
 * Split long text into utterance-sized pieces.
 *
 * Several browsers (notably Chrome on Android) stop an utterance after a short
 * while or truncate very long ones. Queuing sentence-sized chunks keeps the
 * whole answer audible and makes "stop" responsive between chunks.
 */
function speechChunks(text: string, max = 180): string[] {
  const sentences = text.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = "";
  const push = () => {
    if (current.trim()) chunks.push(current.trim());
    current = "";
  };
  for (const sentence of sentences) {
    if (sentence.length > max) {
      push();
      let rest = sentence;
      while (rest.length > max) {
        let cut = rest.lastIndexOf(" ", max);
        if (cut < Math.floor(max / 3)) cut = max;
        chunks.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trim();
      }
      current = rest;
      continue;
    }
    if (`${current} ${sentence}`.trim().length > max) push();
    current = `${current} ${sentence}`.trim();
  }
  push();
  return chunks.length ? chunks : [text];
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
  // Real microphone amplitude, used only by the voice screen's orb. 0 when no
  // analyser is running; it is never a decorative fake level.
  const [level, setLevel] = useState(0);
  // Increments on real speech-synthesis boundary events, so an orb pulse can be
  // tied to actual playback where the browser reports boundaries.
  const [beat, setBeat] = useState(0);
  // Increments when live recognition reports an interim result. It is evidence
  // that audio is actually being heard, used for the listening pulse on browsers
  // that cannot expose a live meter alongside recognition.
  const [activity, setActivity] = useState(0);
  const recRef = useRef<Recognition | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startedAtRef = useRef(0);
  const finalRef = useRef("");
  // True only for an explicit cancellation, not for "stop and transcribe".
  const cancelledRef = useRef(false);
  const mountedRef = useRef(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const levelRafRef = useRef<number | null>(null);
  // Increments whenever speech is replaced or stopped, so a queued chunk from an
  // older answer can never speak over a newer one.
  const speechSeq = useRef(0);
  const capabilities = useServerFn(voiceCapabilities);
  const transcribe = useServerFn(transcribeVoice);

  const stopMeter = useCallback(() => {
    if (levelRafRef.current !== null) {
      cancelAnimationFrame(levelRafRef.current);
      levelRafRef.current = null;
    }
    analyserRef.current?.disconnect();
    analyserRef.current = null;
    const context = audioCtxRef.current;
    audioCtxRef.current = null;
    void context?.close().catch(() => undefined);
    setLevel(0);
  }, []);

  const startMeter = useCallback(
    (stream: MediaStream) => {
      stopMeter();
      const Ctor =
        typeof window === "undefined"
          ? undefined
          : (window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
      if (!Ctor) return;
      try {
        const context = new Ctor();
        // Some browsers create the context suspended even after a click; the
        // meter reads silence until it runs.
        void context.resume().catch(() => undefined);
        const source = context.createMediaStreamSource(stream);
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.7;
        source.connect(analyser);
        audioCtxRef.current = context;
        analyserRef.current = analyser;
        const data = new Uint8Array(analyser.frequencyBinCount);
        let frame = 0;
        const tick = () => {
          const node = analyserRef.current;
          if (!node) return;
          node.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) {
            const value = (data[i] - 128) / 128;
            sum += value * value;
          }
          const rms = Math.sqrt(sum / data.length);
          // ~15 updates a second is enough for a smooth glow and keeps the whole
          // voice screen from re-rendering at 60 Hz.
          if (frame % 4 === 0) setLevel(Math.min(1, rms * 5));
          frame += 1;
          levelRafRef.current = requestAnimationFrame(tick);
        };
        levelRafRef.current = requestAnimationFrame(tick);
      } catch {
        // A meter is optional; capture itself does not depend on it.
      }
    },
    [stopMeter],
  );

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
      if (recorderRef.current?.state !== "inactive") recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      stopMeter();
      window.speechSynthesis?.removeEventListener?.("voiceschanged", load);
      speechSeq.current += 1;
      window.speechSynthesis?.cancel();
    };
  }, [capabilities, stopMeter]);

  const speak = useCallback(
    (
      text: string,
      onEnd?: () => void,
      opts?: { lang?: string; voiceURI?: string; onStart?: () => void },
    ) => {
      if (!("speechSynthesis" in window)) return onEnd?.();
      const seq = ++speechSeq.current;
      // `cancel()` is asynchronous on mobile Chrome: calling `speak()` in the
      // same tick can be dropped. The short deferral is what makes a new answer
      // reliably audible after the previous one is stopped.
      window.speechSynthesis.cancel();
      setPaused(false);
      const spoken = text
        .replace(/https?:\/\/\S+/g, "map link")
        .replace(/[*_#>`]/g, "")
        .replace(/\n{2,}/g, ". ");
      const chunks = speechChunks(spoken);
      const spokenLanguage =
        opts?.lang ??
        (/[\p{Script=Arabic}\p{Script=Devanagari}\p{Script=Gurmukhi}]/u.test(text)
          ? lang
          : "en-IN");
      const all = window.speechSynthesis.getVoices();
      const pickVoice = () =>
        (opts?.voiceURI && all.find((v) => v.voiceURI === opts.voiceURI)) ||
        all.find((v) => v.lang === spokenLanguage) ||
        all.find((v) => v.lang.startsWith(spokenLanguage.split("-")[0])) ||
        all.find((v) => v.lang.startsWith("en"));
      const voice = pickVoice();

      // One completion path: a cancelled or failed utterance must also clear the
      // speaking state, or the screen would show "Speaking" with no audio.
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        // A replaced or stopped answer must not clear the newer answer's state.
        if (seq !== speechSeq.current) return;
        setSpeaking(false);
        setPaused(false);
        onEnd?.();
      };
      let index = 0;
      const next = () => {
        if (seq !== speechSeq.current || !mountedRef.current) return;
        if (index >= chunks.length) {
          finish();
          return;
        }
        const u = new SpeechSynthesisUtterance(chunks[index]);
        u.lang = spokenLanguage;
        u.rate = 0.95;
        if (voice) u.voice = voice;
        const first = index === 0;
        u.onstart = () => {
          if (seq !== speechSeq.current) return;
          setSpeaking(true);
          if (first) opts?.onStart?.();
        };
        u.onboundary = () => {
          if (seq === speechSeq.current) setBeat((value) => value + 1);
        };
        u.onend = () => {
          if (seq !== speechSeq.current) return;
          index += 1;
          next();
        };
        u.onerror = finish;
        window.speechSynthesis.speak(u);
      };
      // Deferring also lets the browser release the previous utterance.
      window.setTimeout(next, 60);
    },
    [lang],
  );

  const stopSpeaking = useCallback(() => {
    speechSeq.current += 1;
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
      startMeter(stream);
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        stopMeter();
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setRecording(false);
        setListening(false);
        setError("failed");
      };
      recorder.onstop = async () => {
        stopMeter();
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
        stopMeter();
        setError("failed");
      }
    },
    [lang, serverStt, transcribe, startMeter, stopMeter],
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
      // Listening replaces any queued speech chunk.
      speechSeq.current += 1;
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
        if (committed || live) setActivity((value) => value + 1);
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
    stopMeter();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
    setListening(false);
    setRecording(false);
    setTranscribing(false);
    setInterim("");
  }, [stopMeter]);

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
    level,
    beat,
    activity,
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
