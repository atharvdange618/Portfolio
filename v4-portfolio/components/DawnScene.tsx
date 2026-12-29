"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactElement } from "react";
import { createDawn, DAWN_HEIGHT, DAWN_MIN_WIDTH, DAWN_MORNING_TICKS, DAWN_RISE_TICKS } from "@/lib/dawn";
import { quipAt, quipDuration } from "@/lib/quips";
import { PixelCanvas, type HeroBox } from "@/lib/skyline";
import { playSound } from "@/lib/sound";
import { currentTheme, subscribeTheme, type ThemeMode } from "@/lib/theme";
import { HeroQuip } from "./HeroQuip";

const ACTION_TICKS = 18;
const GREET_DELAY = 1800;

interface Quip {
  text: string;
  anchor: HeroBox;
}

function serverTheme(): ThemeMode {
  return "dark";
}

export function DawnScene(): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef(-1);
  const riseRef = useRef(0);
  const clicks = useRef(0);
  const anchorRef = useRef<HeroBox | null>(null);
  const [quip, setQuip] = useState<Quip | null>(null);
  const mode = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);

  const speak = useCallback((): void => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    setQuip({ text: quipAt("footer", clicks.current), anchor });
    clicks.current++;
  }, []);

  useEffect(() => {
    if (!quip) return;
    const timer = setTimeout(() => setQuip(null), quipDuration(quip.text));
    return () => clearTimeout(timer);
  }, [quip]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    let tick = 0;
    let visible = false;
    let paint: (() => void) | undefined;

    const run = (): void => {
      clearInterval(timer);
      if (!visible || reduceMotion.matches || !paint) return;
      const frame = paint;
      timer = setInterval(() => {
        if (document.hidden) return;
        tick++;
        if (riseRef.current < DAWN_RISE_TICKS) riseRef.current++;
        if (actionRef.current >= 0) {
          actionRef.current = actionRef.current + 1 >= ACTION_TICKS ? -1 : actionRef.current + 1;
        }
        frame();
      }, 80);
    };

    const build = (): void => {
      const box = canvas.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return;
      const width = Math.max(DAWN_MIN_WIDTH, Math.round((box.width / box.height) * DAWN_HEIGHT));
      canvas.width = width;
      canvas.height = DAWN_HEIGHT;
      const scene = createDawn(width, mode);
      const target = new PixelCanvas(width, DAWN_HEIGHT);
      const image = new ImageData(target.data, width, DAWN_HEIGHT);
      paint = () => {
        const t = reduceMotion.matches ? 1 : riseRef.current / DAWN_RISE_TICKS;
        const after = reduceMotion.matches ? DAWN_MORNING_TICKS : Math.max(0, tick - DAWN_RISE_TICKS);
        const hero = scene.draw(target, tick, {
          rise: 1 - (1 - t) ** 3,
          after,
          action: actionRef.current,
        });
        context.putImageData(image, 0, 0);
        const button = heroRef.current;
        if (button) {
          const left = (hero.x + hero.width / 2) * (box.width / width);
          const top = (hero.y + hero.height / 2) * (box.height / DAWN_HEIGHT);
          button.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%)`;
          button.dataset.ready = "";
        }
        if (actionRef.current < 0 || !anchorRef.current) {
          const sx = box.width / width;
          const sy = box.height / DAWN_HEIGHT;
          anchorRef.current = { x: hero.x * sx, y: hero.y * sy, width: hero.width * sx, height: hero.height * sy };
        }
      };
      paint();
      canvas.dataset.ready = "";
      run();
    };

    let greet: ReturnType<typeof setTimeout> | undefined;
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !paint) build();
      else run();
      clearTimeout(greet);
      if (visible && clicks.current === 0) {
        greet = setTimeout(() => {
          if (clicks.current === 0) speak();
        }, GREET_DELAY);
      }
    });
    seen.observe(canvas);
    const resized = new ResizeObserver(() => {
      if (paint) build();
    });
    resized.observe(canvas);
    const onMotion = (): void => {
      if (paint) build();
    };
    reduceMotion.addEventListener("change", onMotion);
    return () => {
      clearInterval(timer);
      clearTimeout(greet);
      seen.disconnect();
      resized.disconnect();
      reduceMotion.removeEventListener("change", onMotion);
    };
  }, [mode, speak]);

  return (
    <div className="dawn-art">
      <canvas ref={canvasRef} aria-hidden="true" />
      <button
        ref={heroRef}
        type="button"
        className="hero-hit"
        aria-label="Wave goodbye to Spidey"
        onClick={() => {
          actionRef.current = 0;
          speak();
          playSound("spidey");
        }}
      />
      <HeroQuip text={quip?.text ?? null} anchor={quip?.anchor ?? null} prefer="right" />
    </div>
  );
}
