"use client";

import dynamic from "next/dynamic";
import { Eye, Gauge, Monitor, Orbit } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { supportsWebGL2, prefersReducedMotion } from "@/lib/device";
import { useCosmosStore } from "@/stores/cosmosStore";

const CosmosExperience = dynamic(() => import("@/components/cosmos/CosmosExperience"), {
  ssr: false,
  loading: () => <div className="cosmos-loading">Preparing orbit...</div>,
});

export function PortfolioExperience({
  initialFocusId,
  isDeepLink = false,
  children,
}: {
  initialFocusId: string;
  isDeepLink?: boolean;
  children: ReactNode;
}) {
  const [canUseCosmos, setCanUseCosmos] = useState(false);
  const [checked, setChecked] = useState(false);
  const mode = useCosmosStore((state) => state.mode);
  const setMode = useCosmosStore((state) => state.setMode);
  const setCurrentNode = useCosmosStore((state) => state.setCurrentNode);

  useEffect(() => {
    const webgl = supportsWebGL2();
    const reduced = prefersReducedMotion();
    setCanUseCosmos(webgl && !reduced);
    setChecked(true);
    setMode(webgl && !reduced ? "cosmos" : "classic");
    setCurrentNode(initialFocusId);
  }, [initialFocusId, setCurrentNode, setMode]);

  const status = useMemo(() => {
    if (!checked) return "Checking device...";
    if (!canUseCosmos) return "2D classic active";
    return mode === "cosmos" ? "Cosmos active" : "2D classic active";
  }, [canUseCosmos, checked, mode]);

  return (
    <main className="experience-shell">
      <div className="mode-toolbar" aria-label="Display mode">
        <span className="mode-status">
          <Gauge aria-hidden="true" size={16} />
          {status}
        </span>
        <button
          className="toolbar-button"
          type="button"
          onClick={() => setMode("cosmos")}
          disabled={!canUseCosmos}
          aria-pressed={mode === "cosmos"}
        >
          <Orbit aria-hidden="true" size={16} />
          Cosmos
        </button>
        <button
          className="toolbar-button"
          type="button"
          onClick={() => setMode("classic")}
          aria-pressed={mode === "classic"}
        >
          <Monitor aria-hidden="true" size={16} />
          2D
        </button>
        <a className="toolbar-button" href="#classic-content">
          <Eye aria-hidden="true" size={16} />
          Content
        </a>
      </div>

      {canUseCosmos && mode === "cosmos" ? (
        <CosmosExperience initialFocusId={initialFocusId} isDeepLink={isDeepLink} />
      ) : (
        <motion.section
          className="cosmos-fallback-hero"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <p>Tri Dung Nguyen</p>
          <h1>Crazy programmer - professional & ambitious. I ship.</h1>
        </motion.section>
      )}

      <section id="classic-content" className="classic-content">
        {children}
      </section>
    </main>
  );
}
