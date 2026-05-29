import { formatCount } from "@/lib/utils";
import type { ProjectStats } from "@/lib/stats";

export function StatBadge({
  stats,
  npmVersion,
}: {
  stats?: ProjectStats;
  npmVersion?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="text-term-green animate-pulse-dot">●</span>
        {stats?.live ? "live" : "cached"}
      </span>
      {npmVersion && <span className="text-cyan">v{npmVersion}</span>}
      {typeof stats?.downloads === "number" && stats.downloads > 0 && (
        <span>⬇ {formatCount(stats.downloads)}/mo</span>
      )}
      {typeof stats?.stars === "number" && stats.stars > 0 && (
        <span>★ {formatCount(stats.stars)}</span>
      )}
    </div>
  );
}
