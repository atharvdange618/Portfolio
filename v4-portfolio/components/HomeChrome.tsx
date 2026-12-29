"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { cameoSpots, introDialogue } from "@/lib/cameos";
import { quipAt, quipDuration } from "@/lib/quips";
import { useSceneFlow } from "@/lib/scene-flow";
import { createScene, PixelCanvas, SCENE_HEIGHT, type HeroBox, type SceneId } from "@/lib/skyline";
import { HeroQuip } from "./HeroQuip";
import { playSound } from "@/lib/sound";
import { currentTheme, subscribeTheme, type ThemeMode } from "@/lib/theme";

const sections: { id: SceneId; label: string }[] = [
  { id: "intro", label: "intro" },
  { id: "experience", label: "work" },
  { id: "live", label: "live" },
  { id: "projects", label: "projects" },
  { id: "blogs", label: "blogs" },
];

function serverTheme(): ThemeMode {
  return "dark";
}

const ENTER_TICKS = 12;
const ACTION_TICKS = 18;
const GREET_DELAY = 1200;

interface Quip {
  scene: SceneId;
  text: string;
  anchor: HeroBox;
}

interface SkylineProps {
  scene: SceneId;
  hidden: boolean;
  // Sits at the top of its own section and scrolls with the page.
  inline?: boolean;
  greet?: boolean;
}

function Skyline({ scene, hidden, inline = false, greet = true }: SkylineProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(!inline);
  const visibleRef = useRef(!inline);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef(-1);
  const lastScene = useRef<SceneId | null>(null);
  const anchorRef = useRef<HeroBox | null>(null);
  const [quip, setQuip] = useState<Quip | null>(null);
  const [caption, setCaption] = useState<ReturnType<typeof introDialogue>>(null);
  const said = useRef<Partial<Record<SceneId, number>>>({});
  const mode = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
  const current = quip?.scene === scene && !hidden && inView ? quip : null;

  useEffect(() => {
    const root = rootRef.current;
    if (!inline || !root) return;
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      setInView(entry.isIntersecting);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [inline]);

  const speak = useCallback((): void => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const index = said.current[scene] ?? 0;
    said.current[scene] = index + 1;
    setQuip({ scene, text: quipAt(scene, index), anchor });
  }, [scene]);

  useEffect(() => {
    if (!quip) return;
    const timer = setTimeout(() => setQuip(null), quipDuration(quip.text));
    return () => clearTimeout(timer);
  }, [quip]);

  // Say one line the first time each section shows up.
  useEffect(() => {
    if (hidden || !inView || !greet || said.current[scene]) return;
    const timer = setTimeout(() => {
      if (!said.current[scene]) speak();
    }, GREET_DELAY);
    return () => clearTimeout(timer);
  }, [scene, hidden, inView, greet, speak]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    let lastCaption: ReturnType<typeof introDialogue> | undefined;
    let tick = 0;
    let enter = lastScene.current && lastScene.current !== scene ? 0 : ENTER_TICKS;
    lastScene.current = scene;

    const start = (): void => {
      clearInterval(timer);
      const box = canvas.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return;
      const width = Math.max(120, Math.round((box.width / box.height) * SCENE_HEIGHT));
      canvas.width = width;
      canvas.height = SCENE_HEIGHT;
      const frame = createScene(scene, width, mode);
      const { range } = frame;
      const sx = box.width / width;
      const sy = box.height / SCENE_HEIGHT;
      if (scene === "intro") {
        const spots = cameoSpots(width, Math.floor(width / 2));
        if (spots) rootRef.current?.style.setProperty("--iron-man-x", `${spots.left * sx}px`);
      }
      anchorRef.current = { x: range.x * sx, y: range.y * sy, width: range.width * sx, height: range.height * sy };
      const target = new PixelCanvas(width, SCENE_HEIGHT);
      const image = new ImageData(target.data, width, SCENE_HEIGHT);
      const paint = (): void => {
        if (scene === "intro") {
          const next = reduceMotion.matches ? null : introDialogue(width, tick);
          if (next !== lastCaption) {
            lastCaption = next;
            setCaption(next);
          }
        }
        const hero = frame.draw(target, tick, {
          enter: reduceMotion.matches ? 1 : enter / ENTER_TICKS,
          action: actionRef.current,
        });
        context.putImageData(image, 0, 0);
        const button = heroRef.current;
        if (button) {
          const unit = box.height / SCENE_HEIGHT;
          const left = (hero.x + hero.width / 2) * (box.width / width);
          const top = (hero.y + hero.height / 2) * unit;
          button.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%)`;
          button.dataset.ready = "";
        }
      };
      paint();
      canvas.dataset.ready = "";
      if (!reduceMotion.matches) {
        timer = setInterval(() => {
          if (document.hidden || !visibleRef.current) return;
          tick++;
          if (enter < ENTER_TICKS) enter++;
          if (actionRef.current >= 0) {
            actionRef.current = actionRef.current + 1 >= ACTION_TICKS ? -1 : actionRef.current + 1;
          }
          paint();
        }, 80);
      }
    };

    start();
    const observer = new ResizeObserver(start);
    observer.observe(canvas);
    reduceMotion.addEventListener("change", start);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      reduceMotion.removeEventListener("change", start);
    };
  }, [scene, mode]);

  return (
    <div
      ref={rootRef}
      className={inline ? "home-art is-inline" : "home-art"}
      data-away={hidden || undefined}
      inert={hidden}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <button
        ref={heroRef}
        type="button"
        className="hero-hit"
        aria-label="Say hi to Spidey"
        onClick={() => {
          actionRef.current = 0;
          speak();
          playSound("spidey");
        }}
      />
      <HeroQuip text={scene === "intro" && caption ? null : current?.text ?? null} anchor={current?.anchor ?? null} />
      {scene === "intro" && !hidden && inView && caption && (
        <p className="intro-caption" data-speaker={caption.speaker}>
          <strong>{caption.speaker}</strong> {caption.text}
        </p>
      )}
    </div>
  );
}

function useActiveSection(): SceneId {
  const [active, setActive] = useState<SceneId>("intro");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const match = sections.find((section) => section.id === entry.target.id);
          if (match) setActive(match.id);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return active;
}

function useFooterInView(): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const footer = document.getElementById("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "-40% 0px -40% 0px",
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return inView;
}

export function HomeChrome() {
  const active = useActiveSection();
  const atFooter = useFooterInView();
  const flow = useSceneFlow();
  const listRef = useRef<HTMLUListElement>(null);
  const [offset, setOffset] = useState(0);

  useLayoutEffect(() => {
    const place = (): void => {
      const link = listRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
      const item = link?.parentElement;
      if (item) setOffset(item.offsetLeft + item.offsetWidth / 2 - 10);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  return (
    <>
      {flow ? (
        sections.map(({ id }) => {
          const host = document.getElementById(id);
          return host ? createPortal(<Skyline scene={id} hidden={false} inline greet={active === id} />, host, id) : null;
        })
      ) : (
        <Skyline scene={active} hidden={atFooter} />
      )}
      <nav
        aria-label="Sections"
        className="section-nav"
        data-away={atFooter || undefined}
        inert={atFooter}
      >
        <ul ref={listRef}>
          <li
            aria-hidden="true"
            className="nav-spider"
            style={{ transform: `translateX(${offset}px)` }}
          >
            <svg width="20" height="22" viewBox="0 0 10 11" shapeRendering="crispEdges">
              <path fill="var(--faint)" d="M1 2h1v1H1zM2 3h1v1H2zM8 2h1v1H8zM7 3h1v1H7zM0 5h3v1H0zM7 5h3v1H7zM2 7h1v1H2zM1 8h1v2H1zM7 7h1v1H7zM8 8h1v2H8zM3 1h1v2H3zM6 1h1v2H6z" />
              <path fill="#d8342c" d="M4 2h2v1H4zM3 3h4v4H3zM4 7h2v2H4z" />
              <path fill="#2c4fa3" d="M4 4h2v2H4z" />
            </svg>
          </li>
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="hit"
                aria-current={active === id ? "true" : undefined}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
