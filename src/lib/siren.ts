/** Loud repeating two-tone alarm via Web Audio, plus vibration. */
let ctx: AudioContext | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let soundOn = true;
let vibrationOn = true;
let lastOptions: SirenOptions = { sound: true, vibration: true };

export interface SirenOptions {
  sound?: boolean;
  vibration?: boolean;
}

function beep(freq: number, at: number, dur: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "square";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.35, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(ctx.destination);
  o.start(at);
  o.stop(at + dur + 0.05);
}

function cycle() {
  if (!ctx && soundOn) {
    try {
      ctx = new AudioContext();
      void ctx.resume();
    } catch {
      ctx = null;
    }
  }
  if (ctx && soundOn) {
    const t = ctx.currentTime;
    beep(960, t, 0.28);
    beep(720, t + 0.32, 0.28);
  }
  if (vibrationOn) navigator.vibrate?.([300, 100, 300]);
}

/**
 * Start (or reconfigure) the alarm loop. Calling it again with different
 * options applies the change without restarting the interval, so "silence the
 * alarm" never stops the countdown.
 */
export function startSiren(options: SirenOptions = {}) {
  soundOn = options.sound ?? true;
  vibrationOn = options.vibration ?? true;
  lastOptions = { sound: soundOn, vibration: vibrationOn };
  if (!soundOn && !vibrationOn) {
    stopSiren();
    return;
  }
  if (timer) return;
  cycle();
  timer = setInterval(cycle, 700);
}

export function setSirenMuted(muted: boolean) {
  soundOn = !muted;
  vibrationOn = !muted;
  if (muted) {
    if (timer) clearInterval(timer);
    timer = null;
    navigator.vibrate?.(0);
  } else {
    // Restore the person's own sound/vibration switches, not both at once.
    startSiren(lastOptions);
  }
}

export function stopSiren() {
  if (timer) clearInterval(timer);
  timer = null;
  navigator.vibrate?.(0);
}

/** Short tick used by the CPR metronome. */
export function tick() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    beep(1200, ctx.currentTime, 0.05);
  } catch {
    /* audio unavailable */
  }
}
