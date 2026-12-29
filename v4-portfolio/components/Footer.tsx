"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { ReactElement, ReactNode } from "react";
import { FaEnvelope, FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import { DawnScene } from "./DawnScene";

const socials: { label: string; href: string; icon: ReactNode }[] = [
  { label: "X", href: "https://x.com/atharvdangedev", icon: <FaXTwitter /> },
  { label: "GitHub", href: "https://github.com/atharvdange618", icon: <FaGithub /> },
  { label: "LinkedIn", href: "https://linkedin.com/in/atharvdange", icon: <FaLinkedin /> },
];

export function Footer(): ReactElement {
  const isHome = usePathname() === "/";

  return (
    <footer id="footer" className={isHome ? "site-footer is-home" : "site-footer"}>
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <p className="footer-name">Atharv Dange</p>
            <p className="footer-line">
              Full stack engineer in Pune. I rebuild tools to see how they work.
            </p>
            <nav aria-label="Contact from footer" className="footer-socials">
              {socials.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (opens in new tab)`}
                  className="quiet-link"
                >
                  {icon}
                </a>
              ))}
              <a
                href="mailto:atharvdange618@gmail.com"
                aria-label="Email"
                className="quiet-link"
                onClick={() =>
                  window.telemetry?.goal("contact_clicked", { location: "footer" })
                }
              >
                <FaEnvelope />
              </a>
            </nav>
          </div>

          <nav aria-label="Footer" className="footer-links">
            <div>
              <p>read</p>
              <Link href="/projects" className="quiet-link">
                projects
              </Link>
              <Link href="/blogs" className="quiet-link">
                blogs
              </Link>
            </div>
            <div>
              <p>more</p>
              <a
                href="/Atharv-Dange.pdf"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="resume (opens in new tab)"
                className="quiet-link"
                onClick={() => window.telemetry?.goal("resume_opened")}
              >
                resume
              </a>
              <a href="/feed.xml" className="quiet-link">
                rss feed
              </a>
            </div>
          </nav>
        </div>

        <div className="footer-meta">
          <span className="footer-credit">
            <Image src="/spider-a.png" width={26} height={28} alt="" />
            © Atharv Dange
          </span>
          {isHome ? (
            <a href="#intro" className="quiet-link">
              back to top <span aria-hidden="true">↑</span>
            </a>
          ) : (
            <Link href="/" className="quiet-link">
              back home
            </Link>
          )}
        </div>
      </div>
      <DawnScene />
    </footer>
  );
}
