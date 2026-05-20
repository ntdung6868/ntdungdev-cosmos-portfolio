"use client";

import dynamic from "next/dynamic";
import { Eye, Monitor, Orbit } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useLocale } from "@/components/layout/LocaleProvider";
import { siteIdentity } from "@/content/portfolio";
import { supportsWebGL2, prefersReducedMotion } from "@/lib/device";
import { t } from "@/lib/i18n";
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
  const { locale } = useLocale();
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
          <span aria-hidden="true" className="status-dot" />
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
          Classic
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
          <p>{t(siteIdentity.signature, locale)}</p>
          <h1>{t(siteIdentity.heroTitle, locale)}</h1>
          <span>{t(siteIdentity.heroSubtitle, locale)}</span>
        </motion.section>
      )}

      <section id="classic-content" className="classic-content">
        {children}
      </section>
    </main>
  );
}
