const stackGroups = [
  { label: "Languages", items: ["TypeScript"] },
  { label: "Mobile", items: ["React Native", "Expo"] },
  { label: "Frontend", items: ["React", "Next.js"] },
  { label: "Backend", items: ["Node.js", "PostgreSQL", "MongoDB", "Prisma"] },
  { label: "Tooling", items: ["Oxc", "Vitest"] },
  { label: "Infra", items: ["Vercel", "Git", "Hostinger"] },
];

export function Stack() {
  return (
    <div id="stack" className="mt-8">
      <h3 className="mb-3 text-[0.95rem] font-semibold text-fg">tools I use</h3>
      <dl className="flex flex-col gap-1.5 text-[0.92rem]">
        {stackGroups.map(({ label, items }) => (
          <div
            key={label}
            className="grid grid-cols-[var(--gutter)_minmax(0,1fr)] gap-3 sm:gap-4"
          >
            <dt className="text-comment text-[0.85rem] leading-[1.75]">
              {label}
            </dt>
            <dd className="text-muted">{items.join(" · ")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
