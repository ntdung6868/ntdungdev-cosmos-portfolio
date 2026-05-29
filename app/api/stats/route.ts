import { NextResponse } from "next/server";
import { projects } from "@/lib/projects";
import { fetchAllStats } from "@/lib/stats";

// Revalidate the route output hourly.
export const revalidate = 3600;

export async function GET() {
  const stats = await fetchAllStats(
    projects.map((p) => ({ repo: p.repo, npm: p.npm })),
  );
  return NextResponse.json(
    { stats, fetchedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
