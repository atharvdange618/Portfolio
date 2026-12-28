"use client";

import Image from "next/image";
import type { ReactElement, ReactNode } from "react";
import { FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import { About } from "./About";
import { LocalTime } from "./LocalTime";

const MAIL = [
  ".........",
  ".........",
  ".#######.",
  ".##...##.",
  ".#.#.#.#.",
  ".#..#..#.",
  ".#.....#.",
  ".#######.",
  ".........",
];

const PAGE = [
  ".........",
  "..####...",
  "..#####..",
  "..#...#..",
  "..#####..",
  "..#...#..",
  "..#####..",
  "..#####..",
  ".........",
];

function PixelIcon({ rows }: { rows: readonly string[] }): ReactElement {
  return (
    <svg viewBox="0 0 9 9" shapeRendering="crispEdges" fill="currentColor">
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null,
        ),
      )}
    </svg>
  );
}

interface ContactLinkProps {
  href: string;
  label: string;
  icon: ReactNode;
  color: string;
  pixel?: boolean;
  onClick?: () => void;
}

function ContactLink({ href, label, icon, color, pixel = false, onClick }: ContactLinkProps): ReactElement {
  const external = !href.startsWith("mailto:");
  return (
    <a
      href={href}
      onClick={onClick}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-label={external ? `${label} (opens in new tab)` : undefined}
    >
      <span
        className={pixel ? "contact-icon is-pixel" : "contact-icon"}
        style={{ color }}
        aria-hidden="true"
      >
        {icon}
      </span>
      {label}
    </a>
  );
}

function Dot(): ReactElement {
  return (
    <>
      {" "}
      <span className="contact-dot" aria-hidden="true">
        ·
      </span>{" "}
    </>
  );
}

export function Hero(): ReactElement {
  return (
    <section id="intro" className="home-section" aria-label="Intro">
      <div className="rise">
        <header className="intro-head">
          <Image
            src="/avatar.jpg"
            alt=""
            width={735}
            height={737}
            sizes="96px"
            preload
            fetchPriority="high"
            className="intro-avatar"
          />
          <div>
            <h1 className="text-[1.15rem] font-semibold leading-snug">
              Atharv Dange
            </h1>
            <p className="mt-1 text-muted">
              Pune <span aria-hidden="true">·</span> <LocalTime />
            </p>
          </div>
        </header>

        <About />

        <nav aria-label="Contact" className="contact-line">
          reach out on{" "}
          <ContactLink
            href="https://x.com/atharvdangedev"
            label="twitter"
            color="#000"
            icon={<FaXTwitter />}
          />
          ,{" "}
          <ContactLink
            href="mailto:atharvdange618@gmail.com"
            label="email"
            color="#5c5c5c"
            pixel
            icon={<PixelIcon rows={MAIL} />}
            onClick={() =>
              window.telemetry?.goal("contact_clicked", { location: "hero" })
            }
          />{" "}
          or{" "}
          <ContactLink
            href="https://linkedin.com/in/atharvdange"
            label="linkedin"
            color="#0a66c2"
            icon={<FaLinkedin />}
          />
          <Dot />
          <ContactLink
            href="https://github.com/atharvdange618"
            label="github"
            color="#181717"
            icon={<FaGithub />}
          />
          <Dot />
          <ContactLink
            href="/Atharv-Dange.pdf"
            label="resume"
            color="#5c5c5c"
            pixel
            icon={<PixelIcon rows={PAGE} />}
            onClick={() => window.telemetry?.goal("resume_opened")}
          />
        </nav>
      </div>
    </section>
  );
}
