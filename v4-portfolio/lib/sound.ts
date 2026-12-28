export type SoundName = "on" | "theme-light" | "theme-dark" | "spidey" | "copy";

export const SOUND_KEY = "portfolio-sound";

const listeners = new Set<() => void>();

let context: AudioContext | null = null;
let enabled: boolean | undefined;

function storedOn(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

export function currentSoundEnabled(): boolean {
  if (enabled === undefined) enabled = storedOn();
  return enabled;
}

export function subscribeSound(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

export function setSoundEnabled(on: boolean): void {
  enabled = on;
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    // Storage can be blocked; the choice still applies for this visit.
  }
  for (const listener of listeners) listener();
  if (on) playSound("on");
}

function getContext(): AudioContext | null {
  const Ctor = globalThis.AudioContext;
  if (!Ctor) return null;
  if (!context || context.state === "closed") context = new Ctor();
  return context;
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  peak: number,
): void {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

export function playSound(name: SoundName): void {
  if (name !== "on" && !currentSoundEnabled()) return;
  const ctx = getContext();
  if (!ctx) return;
  void ctx.resume();
  const now = ctx.currentTime;
  const peak = 0.035;

  switch (name) {
    case "on":
      tone(ctx, 660, now, 0.07, peak);
      return;
    case "theme-light":
      tone(ctx, 784, now, 0.06, peak);
      tone(ctx, 1046, now + 0.05, 0.07, peak);
      return;
    case "theme-dark":
      tone(ctx, 659, now, 0.06, peak);
      tone(ctx, 440, now + 0.05, 0.07, peak);
      return;
    case "spidey":
      tone(ctx, 523, now, 0.05, peak);
      tone(ctx, 659, now + 0.045, 0.05, peak);
      tone(ctx, 784, now + 0.09, 0.07, peak);
      return;
    case "copy":
      tone(ctx, 880, now, 0.045, peak);
      tone(ctx, 1174, now + 0.04, 0.06, peak);
  }
}
