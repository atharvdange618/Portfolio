import Link from "next/link";

interface Props {
  href: string;
  children: React.ReactNode;
}

export function BackLink({ href, children }: Props) {
  return (
    <Link href={href} className="quiet-link hit inline-flex w-fit items-center gap-2 py-2 text-[0.9rem]">
      <span aria-hidden="true">←</span>
      {children}
    </Link>
  );
}
