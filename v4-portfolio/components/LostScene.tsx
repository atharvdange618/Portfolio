"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactElement } from "react";
import { createLost, LOST_HEIGHT, LOST_MIN_WIDTH } from "@/lib/lost";
import { quipAt, quipDuration } from "@/lib/quips";
import { PixelCanvas, type HeroBox } from "@/lib/skyline";
import { playSound } from "@/lib/sound";
import { currentTheme, subscribeTheme, type ThemeMode } from "@/lib/theme";
import { HeroQuip } from "./HeroQuip";

const ENTER_TICKS = 16;
const ACTION_TICKS = 18;
const GREET_DELAY = 1500;

interface Quip {
  text: string;
  anchor: HeroBox;
}

function serverTheme(): ThemeMode {
  return "dark";
}

export function LostPath(): ReactElement {
  const path = usePathname();
  return <code className="lost-path">{path}</code>;
}

export function LostScene(): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef(-1);
  const enterRef = useRef(0);
  const clicks = useRef(0);
  const anchorRef = useRef<HeroBox | null>(null);
  const [quip, setQuip] = useState<Quip | null>(null);
  const mode = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);

  const speak = useCallback((): void => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    setQuip({ text: quipAt("lost", clicks.current), anchor });
    clicks.current++;
  }, []);

  useEffect(() => {
    if (!quip) return;
    const timer = setTimeout(() => setQuip(null), quipDuration(quip.text));
    return () => clearTimeout(timer);
  }, [quip]);

  useEffect(() => {
    const greet = setTimeout(() => {
      if (clicks.current === 0) speak();
    }, GREET_DELAY);
    return () => clearTimeout(greet);
  }, [speak]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    let tick = 0;
    let visible = true;
    let paint: (() => void) | undefined;

    const run = (): void => {
      clearInterval(timer);
      if (!visible || reduceMotion.matches || !paint) return;
      const frame = paint;
      timer = setInterval(() => {
        if (document.hidden) return;
        tick++;
        if (enterRef.current < ENTER_TICKS) enterRef.current++;
        if (actionRef.current >= 0) {
          actionRef.current = actionRef.current + 1 >= ACTION_TICKS ? -1 : actionRef.current + 1;
        }
        frame();
      }, 80);
    };

    const build = (): void => {
      const box = canvas.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return;
      const width = Math.max(LOST_MIN_WIDTH, Math.round((box.width / box.height) * LOST_HEIGHT));
      canvas.width = width;
      canvas.height = LOST_HEIGHT;
      const scene = createLost(width, mode);
      const target = new PixelCanvas(width, LOST_HEIGHT);
      const image = new ImageData(target.data, width, LOST_HEIGHT);
      const sx = box.width / width;
      const sy = box.height / LOST_HEIGHT;
      const { range } = scene;
      anchorRef.current = { x: range.x * sx, y: range.y * sy, width: range.width * sx, height: range.height * sy };
      paint = () => {
        const enter = reduceMotion.matches ? 1 : enterRef.current / ENTER_TICKS;
        const hero = scene.draw(target, tick, { enter, action: actionRef.current });
        context.putImageData(image, 0, 0);
        const button = heroRef.current;
        if (button) {
          const left = (hero.x + hero.width / 2) * sx;
          const top = (hero.y + hero.height / 2) * sy;
          button.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%)`;
          button.dataset.ready = "";
        }
      };
      paint();
      canvas.dataset.ready = "";
      run();
    };

    build();
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    seen.observe(canvas);
    const resized = new ResizeObserver(build);
    resized.observe(canvas);
    reduceMotion.addEventListener("change", build);
    return () => {
      clearInterval(timer);
      seen.disconnect();
      resized.disconnect();
      reduceMotion.removeEventListener("change", build);
    };
  }, [mode]);

  return (
    <div className="lost-scene">
      <canvas ref={canvasRef} aria-hidden="true" />
      <button
        ref={heroRef}
        type="button"
        className="hero-hit"
        aria-label="Ask Spidey for directions"
        onClick={() => {
          actionRef.current = 0;
          speak();
          playSound("spidey");
        }}
      />
      <HeroQuip text={quip?.text ?? null} anchor={quip?.anchor ?? null} prefer="left" />
    </div>
  );
}
