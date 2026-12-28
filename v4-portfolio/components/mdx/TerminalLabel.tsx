import { cn } from "@/lib/utils";

type Props = {
  command: string;
  className?: string;
};

export function TerminalLabel({ command, className }: Props) {
  return (
    <h2 className={cn("mb-4 text-[1.15rem] font-semibold", className)}>
      {command}
    </h2>
  );
}
