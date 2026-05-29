import { cn } from "@/lib/utils";

export function SectionHeading({
  index,
  title,
  className,
}: {
  index: string;
  title: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-10", className)}>
      <div className="font-mono text-xs uppercase tracking-[0.3em] text-cyan">
        {index}
      </div>
      <h2 className="mt-2 font-display text-4xl font-bold text-ink md:text-5xl">
        {title}
      </h2>
    </div>
  );
}
