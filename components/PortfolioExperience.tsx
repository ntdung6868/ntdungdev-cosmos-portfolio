"use client";

import dynamic from "next/dynamic";
import { Eye, Monitor, Orbit } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { supportsWebGL2, prefersReducedMotion } from "@/lib/device";
import { useCosmosStore } from "@/stores/cosmosStore";

const CosmosExperience = dynamic(() => import("@/components/cosmos/CosmosExperience"), {
  ssr: false,
  loading: () => <div className="ambient-loading" aria-hidden="true" />,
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
    const canRender3d = supportsWebGL2() && !prefersReducedMotion();
    setCanUseCosmos(canRender3d);
    setChecked(true);
    setMode(canRender3d ? "cosmos" : "classic");
    setCurrentNode(initialFocusId);
  }, [initialFocusId, setCurrentNode, setMode]);

  const modeLabel = useMemo(() => {
    if (!checked) return "Checking";
    if (!canUseCosmos || mode === "classic") return "2D";
    return "3D";
  }, [canUseCosmos, checked, mode]);

  return (
    <main className={`experience-shell ${mode === "classic" ? "is-classic" : "is-cosmos"}`}>
      <a className="skip-link" href="#classic-content">
        Skip to content
      </a>

      <div className="ambient-stage" aria-hidden="true">
        {canUseCosmos && mode === "cosmos" ? (
          <CosmosExperience initialFocusId={initialFocusId} isDeepLink={isDeepLink} />
        ) : (
          <div className="classic-nebula" />
        )}
      </div>
      <div className="page-atmosphere" aria-hidden="true" />

      <div className="mode-switch" aria-label="Display mode">
        <span>{modeLabel}</span>
        <button
          type="button"
          onClick={() => setMode("cosmos")}
          disabled={!canUseCosmos}
          aria-pressed={mode === "cosmos"}
          title="Cosmos mode"
        >
          <Orbit aria-hidden="true" size={16} />
        </button>
        <button
          type="button"
          onClick={() => setMode("classic")}
          aria-pressed={mode === "classic"}
          title="2D mode"
        >
          <Monitor aria-hidden="true" size={16} />
        </button>
        <a href="#classic-content" title="Content">
          <Eye aria-hidden="true" size={16} />
        </a>
      </div>

      <section id="classic-content" className="content-shell">
        {children}
      </section>
    </main>
  );
}
