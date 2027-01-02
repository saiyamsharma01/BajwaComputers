let audioCtx: AudioContext | null = null;
let enabled = false;
let initialized = false;

function readInitial(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    enabled = window.localStorage.getItem("bc_sound") === "on";
  } catch {
    enabled = false;
  }
}

export function isSoundOn(): boolean {
  readInitial();
  return enabled;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
  initialized = true;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("bc_sound", value ? "on" : "off");
  } catch {
    // Ignore storage errors in private browsing.
  }
}

function playTone(
  fromFreq: number,
  toFreq: number,
  durationSec: number,
  type: OscillatorType = "sine",
  volume = 0.06
): void {
  if (!isSoundOn() || typeof window === "undefined") return;
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return;
    audioCtx = audioCtx || new AudioCtor();
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(fromFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, toFreq), now + durationSec);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + durationSec);
  } catch {
    // Audio playback failure must never disrupt UX.
  }
}

export const sfx = {
  tap: () => playTone(420, 180, 0.085, "triangle", 0.055),
  pop: () => playTone(300, 680, 0.11, "sine", 0.06),
  success: () => {
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      window.setTimeout(() => playTone(freq, freq, 0.16, "sine", 0.055), i * 85);
    });
  },
};
