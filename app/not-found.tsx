import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative z-10 grid min-h-screen place-items-center px-6">
      <div className="panel p-10 text-center font-mono">
        <div className="text-term-green">$ route --resolve</div>
        <div className="mt-2 text-magenta">404 · signal lost</div>
        <Link
          href="/"
          className="mt-6 inline-block text-cyan hover:underline"
          data-cursor="pointer"
        >
          ← return to deck
        </Link>
      </div>
    </main>
  );
}
