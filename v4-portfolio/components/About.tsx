import Link from "next/link";
import type { ReactElement } from "react";
import { IntentLink } from "./IntentLink";

function Out({ href, children }: { href: string; children: string }): ReactElement {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${children} (opens in new tab)`}
      className="link"
    >
      {children}
    </a>
  );
}

export function About(): ReactElement {
  return (
    <div id="about" className="mt-3 flex flex-col gap-2.5 text-muted sm:mt-6 sm:gap-3.5">
      <p>
        Full stack engineer and React Native developer, nearly 3 years in. I
        went from junior to team lead at Smartscripts, then freelanced on{" "}
        <Out href="https://www.mentoraidconnect.com">MentorAID Connect</Out>,
        where students book one-on-one calls with mentors or get their answer
        sheets checked.
      </p>
      <p>
        Mobile is where I go deepest:{" "}
        <Out href="https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai">
          Shikai
        </Out>{" "}
        on the Play Store,{" "}
        <Out href="https://kaesu.atharvdange.com">Kaesu</Out> for splitting
        bills, and a{" "}
        <IntentLink
          href="/blogs/building-a-custom-e-book-reader-in-react-native-when-libraries-fail-build-your-own"
          className="link"
        >
          custom e-book reader
        </IntentLink>{" "}
        with Kotlin modules.
      </p>
      <p>
        Curiosity drives the rest:{" "}
        <Out href="https://usetelemetry.vercel.app">Telemetry</Out>,{" "}
        <Out href="https://www.npmjs.com/package/@atharvdange/toolchain">
          Toolchain
        </Out>
        , the{" "}
        <Out href="https://github.com/atharvdange618/Mekiki">Mekiki</Out> AI
        agent and my{" "}
        <Link href="/blogs" className="link">
          blogs
        </Link>
        . Off the clock I&apos;m a cinephile, anime fan and Marvel guy who loves
        music, classical works and literature.
      </p>
      <blockquote className="about-quote">
        <p>
          If I am worth anything later, I am worth something now. For wheat is
          wheat, even if people think it is a grass in the beginning.
        </p>
        <footer>Vincent van Gogh</footer>
      </blockquote>
    </div>
  );
}
