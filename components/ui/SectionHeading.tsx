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
  // index like "02 / work" -> big ghost number "02"
  const big = index.trim().split(/[\s/]/)[0];

  return (
    <div className={cn("relative mb-12", className)}>
      {/* giant ghosted index behind the title */}
      <span
        aria-hidden
        className="pointer-events-none absolute -left-2 -top-16 select-none font-display text-[7rem] font-bold leading-none text-white/[0.035] md:-top-20 md:text-[10rem]"
      >
        {big}
      </span>

      <div className="relative">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-cyan">
          <span className="h-px w-8 bg-cyan/50" />
          {index}
        </div>
        <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink md:text-6xl">
          {title}
        </h2>
      </div>
    </div>
  );
}
