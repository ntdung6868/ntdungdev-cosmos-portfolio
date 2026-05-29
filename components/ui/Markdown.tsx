import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-deck max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: (p) => (
            <h1 className="font-display text-3xl font-bold text-ink" {...p} />
          ),
          h2: (p) => (
            <h2 className="mt-8 font-display text-2xl font-bold text-ink" {...p} />
          ),
          h3: (p) => (
            <h3 className="mt-6 font-display text-xl font-semibold text-ink" {...p} />
          ),
          p: (p) => <p className="mt-4 leading-relaxed text-ink/80" {...p} />,
          ul: (p) => (
            <ul className="mt-4 list-disc space-y-1 pl-5 text-ink/80" {...p} />
          ),
          a: (p) => <a className="text-cyan underline-offset-4 hover:underline" {...p} />,
          code: (p) => (
            <code
              className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-sm text-term-green"
              {...p}
            />
          ),
          pre: (p) => (
            <pre
              className="mt-4 overflow-x-auto rounded-lg border border-[var(--border)] bg-black/40 p-4 font-mono text-sm"
              {...p}
            />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
