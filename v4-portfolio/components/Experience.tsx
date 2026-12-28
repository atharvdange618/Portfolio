import type { ReactElement } from "react";
import { LuChevronDown } from "react-icons/lu";
import { Stack } from "./Stack";

interface Role {
  company: string;
  year: string;
  summary: string;
  title: string;
  period: string;
  place: string;
  mark: string;
  color: string;
  stack: string[];
  points: string[];
  current?: boolean;
}

const roles: Role[] = [
  {
    company: "Freelance",
    year: "now",
    summary: "building MentorAID Connect",
    title: "Full Stack Engineer",
    period: "Mar 2026 – present",
    place: "Remote",
    mark: "A",
    color: "#d8342c",
    stack: ["TypeScript", "Next.js", "PostgreSQL", "Drizzle", "Clerk", "Razorpay"],
    current: true,
    points: [
      "Built MentorAID Connect with a 3-person team for MentorAID, a Delhi-based UPSC-prep startup: students book one-on-one mentor sessions and buy answer-copy evaluation packages",
      "Designed slot booking with 20-minute payment holds that expire on read, plus Razorpay payments that snapshot price and time onto each order",
    ],
  },
  {
    company: "Smartscripts",
    year: "2024",
    summary: "led the dev team on 4 products",
    title: "Jr Software Engineer → Software Development Team Lead",
    period: "Mar 2024 – Mar 2026",
    place: "Pune, India",
    mark: "S",
    color: "#2c4fa3",
    stack: ["Node.js", "PostgreSQL", "Prisma", "Next.js", "React Native"],
    points: [
      "Built and shipped production products end-to-end across the full stack",
      "Took ownership of the IT department: architecture decisions, client-facing project scoping, quotations, and on-time delivery",
      "Mentored interns and junior developers",
      "Conducted technical interviews for new hires",
      "Entered a profit-share agreement reflecting expanded ownership and responsibility over the firm's technical direction",
    ],
  },
];

function Mark({ role }: { role: Role }): ReactElement {
  return (
    <span className="role-mark" style={{ color: role.color }} aria-hidden="true">
      {role.mark}
    </span>
  );
}

function Knot(): ReactElement {
  return (
    <svg className="strand-knot" width="18" height="18" viewBox="0 0 9 9" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
      <path d="M4 0h1v9H4zM0 4h9v1H0zM1 1h1v1H1zM7 1h1v1H7zM1 7h1v1H1zM7 7h1v1H7zM2 2h1v1H2zM6 2h1v1H6zM2 6h1v1H2zM6 6h1v1H6z" />
    </svg>
  );
}

function Spider(): ReactElement {
  return (
    <svg className="strand-spider" width="20" height="22" viewBox="0 0 10 11" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="var(--faint)" d="M1 2h1v1H1zM2 3h1v1H2zM8 2h1v1H8zM7 3h1v1H7zM0 5h3v1H0zM7 5h3v1H7zM2 7h1v1H2zM1 8h1v2H1zM7 7h1v1H7zM8 8h1v2H8zM3 1h1v2H3zM6 1h1v2H6z" />
      <path fill="#d8342c" d="M4 2h2v1H4zM3 3h4v4H3zM4 7h2v2H4z" />
      <path fill="#2c4fa3" d="M4 4h2v2H4z" />
    </svg>
  );
}

export function Experience(): ReactElement {
  return (
    <section id="experience" className="home-section">
      <div>
        <h2 className="section-title">work</h2>
        <ol className="rows strand">
          {roles.map((role) => (
            <li key={role.company} className="has-preview" data-now={role.current ? "" : undefined}>
              <span className="when">{role.year}</span>
              <Knot />
              <details className="role">
                <summary>
                  <Mark role={role} />
                  <span>
                    <b className="font-semibold text-fg">{role.company}</b> {role.summary}
                    <LuChevronDown className="role-chevron" aria-hidden="true" />
                  </span>
                </summary>
                <div className="role-body">
                  <p className="text-fg">{role.title}</p>
                  <p className="text-[0.8rem] text-comment">
                    {role.period} · {role.place}
                  </p>
                  <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 leading-relaxed marker:text-comment">
                    {role.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[0.8rem] text-comment">{role.stack.join(" · ")}</p>
                </div>
              </details>
              <div className="preview-card role-card" aria-hidden="true">
                <div className="flex items-start gap-2.5">
                  <Mark role={role} />
                  <div>
                    <p className="font-semibold text-fg">{role.company}</p>
                    <p className="text-[0.78rem] text-comment">{role.title}</p>
                  </div>
                </div>
                <p className="mt-2.5">{role.stack.join(" · ")}</p>
                <p className="mt-2 text-[0.78rem] text-comment">
                  {role.period} · {role.place}
                </p>
              </div>
            </li>
          ))}
          <li className="strand-end" aria-hidden="true">
            <Spider />
          </li>
        </ol>
        <Stack />
      </div>
    </section>
  );
}
