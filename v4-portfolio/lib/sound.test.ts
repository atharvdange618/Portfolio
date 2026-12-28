import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SoundToggle } from "../components/SoundToggle";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

function stubStorage(initial: Record<string, string> = {}) {
  const storage = new Map(Object.entries(initial));
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, value);
    },
  });
  return storage;
}

function stubAudio() {
  const starts: number[] = [];
  class FakeContext {
    currentTime = 0;
    state: AudioContextState = "running";
    destination = {};
    resume = vi.fn(async () => undefined);
    createOscillator() {
      return {
        type: "sine" as OscillatorType,
        frequency: { value: 0 },
        connect: vi.fn(),
        start: (time: number) => {
          starts.push(time);
        },
        stop: vi.fn(),
      };
    }
    createGain() {
      return {
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      };
    }
  }
  vi.stubGlobal("AudioContext", FakeContext);
  return starts;
}

async function loadSound() {
  return import("./sound");
}

describe("sound preference", () => {
  it("starts off when nothing is stored", async () => {
    stubStorage();
    const { currentSoundEnabled } = await loadSound();
    expect(currentSoundEnabled()).toBe(false);
  });

  it("reads a stored on choice", async () => {
    stubStorage({ "portfolio-sound": "on" });
    const { currentSoundEnabled } = await loadSound();
    expect(currentSoundEnabled()).toBe(true);
  });

  it("saves the choice and still works when storage is blocked", async () => {
    const storage = stubStorage();
    stubAudio();
    const sound = await loadSound();
    sound.setSoundEnabled(true);
    expect(sound.currentSoundEnabled()).toBe(true);
    expect(storage.get("portfolio-sound")).toBe("on");

    vi.resetModules();
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    const blocked = await loadSound();
    expect(() => blocked.setSoundEnabled(true)).not.toThrow();
    expect(blocked.currentSoundEnabled()).toBe(true);
  });
});

describe("playSound", () => {
  it("stays silent while sound is off", async () => {
    stubStorage();
    const starts = stubAudio();
    const { playSound } = await loadSound();
    playSound("copy");
    playSound("spidey");
    expect(starts).toEqual([]);
  });

  it("plays a short blip after sound is turned on", async () => {
    stubStorage();
    const starts = stubAudio();
    const { playSound, setSoundEnabled } = await loadSound();
    setSoundEnabled(true);
    expect(starts.length).toBeGreaterThan(0);
    const afterEnable = starts.length;
    playSound("theme-light");
    expect(starts.length).toBeGreaterThan(afterEnable);
  });

  it("does nothing when the browser has no AudioContext", async () => {
    stubStorage({ "portfolio-sound": "on" });
    vi.stubGlobal("AudioContext", undefined);
    const { playSound } = await loadSound();
    expect(() => playSound("copy")).not.toThrow();
  });
});

describe("SoundToggle", () => {
  it("renders muted by default", () => {
    const html = renderToStaticMarkup(createElement(SoundToggle));
    expect(html).toContain('aria-label="Turn sound on"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain("sound-toggle");
    expect(html).toContain("sound-off");
    expect(html).not.toContain("sound-waves");
  });
});
