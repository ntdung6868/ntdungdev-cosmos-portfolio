"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, Sparkles, Stars } from "@react-three/drei";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowLeft, ExternalLink, FastForward, Mail, Navigation, Radio, Rocket, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { portfolioNodes, defaultTourPath, siteIdentity, type PortfolioNode } from "@/content/portfolio";
import { useLocale } from "@/components/layout/LocaleProvider";
import { isLikelyMobile } from "@/lib/device";
import { t } from "@/lib/i18n";
import { useCosmosStore } from "@/stores/cosmosStore";

type CosmosExperienceProps = {
  initialFocusId: string;
  isDeepLink: boolean;
};

const nodeMap = new Map(portfolioNodes.map((node) => [node.id, node]));
const primarySceneNodes = portfolioNodes.filter((node) => node.nodeRole === "primary-section");

export default function CosmosExperience({ initialFocusId, isDeepLink }: CosmosExperienceProps) {
  const { locale } = useLocale();
  const router = useRouter();
  const currentNodeId = useCosmosStore((state) => state.currentNodeId);
  const setCurrentNode = useCosmosStore((state) => state.setCurrentNode);
  const openOverlay = useCosmosStore((state) => state.openOverlay);
  const setTourState = useCosmosStore((state) => state.setTourState);
  const markIntroSkipped = useCosmosStore((state) => state.markIntroSkipped);
  const [isMobile, setIsMobile] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [introStartTime, setIntroStartTime] = useState<number | null>(null);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const focusedNode = nodeMap.get(currentNodeId);

  useEffect(() => {
    setIsMobile(isLikelyMobile());
  }, []);

  useEffect(() => {
    setCurrentNode(initialFocusId);
    const hasSeenIntro = window.localStorage.getItem("cosmos_intro_seen") === "1";
    const shouldPlayIntro = !isDeepLink && !hasSeenIntro && initialFocusId === "identity-core";
    setIntroActive(shouldPlayIntro);
    setIntroStartTime(shouldPlayIntro ? performance.now() : null);
    setTourState(shouldPlayIntro ? "intro" : "focused");
  }, [initialFocusId, isDeepLink, setCurrentNode, setTourState]);

  useEffect(() => {
    if (!introActive) return;
    const skip = () => {
      window.localStorage.setItem("cosmos_intro_seen", "1");
      setIntroActive(false);
      setTourState("focused");
    };
    window.addEventListener("keydown", skip, { once: true });
    const timeout = window.setTimeout(skip, 3900);
    return () => {
      window.removeEventListener("keydown", skip);
      window.clearTimeout(timeout);
    };
  }, [introActive, setTourState]);

  useEffect(() => {
    if (tourIndex === null) return;
    const nodeId = defaultTourPath[tourIndex];
    if (!nodeId) {
      setTourIndex(null);
      setTourState("focused");
      return;
    }

    setCurrentNode(nodeId);
    const timeout = window.setTimeout(() => setTourIndex((index) => (index === null ? null : index + 1)), 2300);
    return () => window.clearTimeout(timeout);
  }, [tourIndex, setCurrentNode, setTourState]);

  const handleNodeSelect = (node: PortfolioNode) => {
    openOverlay(node.id);
    router.push(node.route, { scroll: false });
  };

  const skipIntro = () => {
    window.localStorage.setItem("cosmos_intro_seen", "1");
    markIntroSkipped();
    setIntroActive(false);
    setTourState("focused");
  };

  const startTour = () => {
    skipIntro();
    setTourState("touring");
    setTourIndex(0);
  };

  const focusNode = (node: PortfolioNode) => {
    setCurrentNode(node.id);
    setTourState("focused");
    router.push(node.route, { scroll: false });
  };

  return (
    <section className="cosmos-stage" aria-label="Interactive cosmos portfolio">
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.6]}
        camera={{ position: [0, 2.4, 9], fov: 48, near: 0.1, far: 120 }}
        gl={{ antialias: !isMobile, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.14;
        }}
      >
        <color attach="background" args={["#020617"]} />
        <fog attach="fog" args={["#020617", 22, 70]} />
        <ambientLight intensity={0.52} />
        <pointLight position={[0, 3, 0]} intensity={8.5} color="#26F3FF" distance={30} />
        <pointLight position={[7, 5, 8]} intensity={2.4} color="#6366F1" distance={45} />
        <Stars radius={58} depth={32} count={isMobile ? 1500 : 5200} factor={4} saturation={0.25} fade speed={0.35} />
        <Sparkles
          count={isMobile ? 42 : 120}
          scale={[28, 8, 28]}
          size={isMobile ? 0.9 : 1.25}
          speed={0.18}
          opacity={0.32}
          color="#A5F3FC"
        />
        {!isMobile && <NebulaVeils />}
        {!isMobile && <DataCurrents />}
        <CameraRig
          currentNodeId={currentNodeId}
          introActive={introActive}
          introStartTime={introStartTime}
          isMobile={isMobile}
        />
        <OrbitLines />
        {portfolioNodes.map((node) => (
          <CosmosNodeMesh
            key={node.id}
            node={node}
            selected={node.id === currentNodeId}
            locale={locale}
            onSelect={handleNodeSelect}
          />
        ))}
      </Canvas>

      <div className="cosmos-vignette" aria-hidden="true" />
      <div className="cosmos-scanlines" aria-hidden="true" />
      <div className="cosmos-reticle" aria-hidden="true" />

      <nav className="cosmos-orbit-dock" aria-label={locale === "en" ? "Cosmos destinations" : "Điểm đến trong vũ trụ"}>
        <span>{locale === "en" ? "Navigate" : "Điều hướng"}</span>
        {primarySceneNodes.map((node) => (
          <button
            key={node.id}
            type="button"
            className={node.id === currentNodeId ? "active" : ""}
            onClick={() => focusNode(node)}
          >
            <i style={{ background: node.visual.primaryColor }} />
            {t(node.shortLabel ?? node.label, locale)}
          </button>
        ))}
      </nav>

      <div className={`cosmos-hud ${isDeepLink ? "compact" : ""}`}>
        <div>
          <div className="mission-kicker">
            <span>
              <Radio aria-hidden="true" size={14} />
              {locale === "en" ? "Premium AI Portfolio" : "Portfolio AI cao cấp"}
            </span>
            <span>{t(siteIdentity.signature, locale)}</span>
          </div>
          <h1>{isDeepLink && focusedNode ? t(focusedNode.label, locale) : t(siteIdentity.heroTitle, locale)}</h1>
          <p className="mission-copy">
            {focusedNode && isDeepLink ? t(focusedNode.inspectorSummary ?? focusedNode.summary, locale) : t(siteIdentity.heroSubtitle, locale)}
          </p>
        </div>
        <div className="mission-actions">
          <a className="primary-action" href="#featured-work">
            <ArrowDown aria-hidden="true" size={18} />
            {locale === "en" ? "View work" : "Xem sản phẩm"}
          </a>
          <a className="secondary-action" href="/contact">
            <Mail aria-hidden="true" size={17} />
            {locale === "en" ? "Contact" : "Liên hệ"}
          </a>
          <button className="ghost-action" type="button" onClick={startTour}>
            <Rocket aria-hidden="true" size={18} />
            {locale === "en" ? "Explore cosmos" : "Khám phá cosmos"}
          </button>
          <a className="ghost-action" href="#classic-content">
            <Navigation aria-hidden="true" size={17} />
            {locale === "en" ? "Index" : "Mục lục"}
          </a>
        </div>
      </div>

      <AnimatePresence>
        {introActive ? (
          <motion.div
            className="intro-skip"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <span>{locale === "en" ? "Press any key to skip" : "Nhấn phím bất kỳ để bỏ qua"}</span>
            <button type="button" onClick={skipIntro}>
              <FastForward aria-hidden="true" size={16} />
              {locale === "en" ? "Skip intro" : "Bỏ qua"}
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <CosmosOverlay />
    </section>
  );
}

function CameraRig({
  currentNodeId,
  introActive,
  introStartTime,
  isMobile,
}: {
  currentNodeId: string;
  introActive: boolean;
  introStartTime: number | null;
  isMobile: boolean;
}) {
  const { camera } = useThree();
  const keys = useRef(new Set<string>());
  const freeOffset = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3());

  useEffect(() => {
    const down = (event: KeyboardEvent) => keys.current.add(event.key.toLowerCase());
    const up = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((state, delta) => {
    const node = nodeMap.get(currentNodeId) ?? nodeMap.get("identity-core");
    if (!node) return;

    const waypoint = node.cameraWaypoint;
    const targetPosition = new THREE.Vector3(...waypoint.position);
    const targetLookAt = new THREE.Vector3(...waypoint.target);
    const speed = isMobile ? 0.55 : 0.9;

    if (keys.current.has("w")) freeOffset.current.z -= delta * speed * 3;
    if (keys.current.has("s")) freeOffset.current.z += delta * speed * 3;
    if (keys.current.has("a")) freeOffset.current.x -= delta * speed * 3;
    if (keys.current.has("d")) freeOffset.current.x += delta * speed * 3;
    freeOffset.current.multiplyScalar(0.985);

    if (introActive && introStartTime !== null) {
      const elapsed = Math.min((performance.now() - introStartTime) / 3900, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      camera.position.set(0, 8, 36).lerp(targetPosition, eased);
    } else {
      camera.position.lerp(targetPosition.clone().add(freeOffset.current), 1 - Math.exp(-delta * 2.3));
    }

    lookAt.current.lerp(targetLookAt, 1 - Math.exp(-delta * 3.2));
    camera.lookAt(lookAt.current);
    if ("fov" in camera) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, waypoint.fov, 1 - Math.exp(-delta * 2));
      camera.updateProjectionMatrix();
    }

    state.scene.rotation.y += delta * 0.004;
  });

  return null;
}

function NebulaVeils() {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.z += delta * 0.003;
  });

  return (
    <group ref={group}>
      {[
        { color: "#26F3FF", position: [-12, 6, -24], size: [28, 4.6], rotationY: -0.22 },
        { color: "#6366F1", position: [10, -4, -29], size: [34, 5.4], rotationY: 0.34 },
        { color: "#A3E635", position: [1, 9, -36], size: [42, 6.2], rotationY: -0.08 },
      ].map((veil) => (
        <mesh
          key={veil.color}
          position={veil.position as [number, number, number]}
          rotation={[0.2, veil.rotationY, 0.08]}
        >
          <planeGeometry args={veil.size as [number, number]} />
          <meshBasicMaterial color={veil.color} transparent opacity={0.038} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function DataCurrents() {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y -= delta * 0.012;
  });

  return (
    <group ref={group}>
      {[
        { radius: 10.8, color: "#26F3FF", opacity: 0.12, tilt: 0.08 },
        { radius: 14.8, color: "#6366F1", opacity: 0.09, tilt: -0.18 },
        { radius: 20.2, color: "#A3E635", opacity: 0.055, tilt: 0.22 },
      ].map((current) => (
        <mesh key={current.radius} rotation={[Math.PI / 2.75, current.tilt, current.tilt * 1.8]}>
          <torusGeometry args={[current.radius, 0.006, 8, 220]} />
          <meshBasicMaterial
            color={current.color}
            transparent
            opacity={current.opacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function OrbitLines() {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {[4.9, 7.1, 9.4, 12.4, 17.5].map((radius) => (
        <mesh key={radius}>
          <torusGeometry args={[radius, 0.008, 8, 160]} />
          <meshBasicMaterial color="#1f9baa" transparent opacity={radius > 13 ? 0.18 : 0.28} />
        </mesh>
      ))}
    </group>
  );
}

function CosmosNodeMesh({
  node,
  selected,
  locale,
  onSelect,
}: {
  node: PortfolioNode;
  selected: boolean;
  locale: "en" | "vi";
  onSelect: (node: PortfolioNode) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const color = node.visual.primaryColor;
  const accent = node.visual.accentColor;

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * (node.nodeRole === "identity-core" ? 0.28 : 0.15);
    group.current.position.y = node.scenePosition[1] + Math.sin(Date.now() * 0.001 + node.scenePosition[0]) * 0.035;
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(node);
  };

  return (
    <group
      ref={group}
      position={node.scenePosition}
      scale={selected ? node.sceneScale * 1.08 : hovered ? node.sceneScale * 1.035 : node.sceneScale}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <NodePrimitive node={node} color={color} accent={accent} selected={selected} />
      {selected || hovered || node.nodeRole === "identity-core" ? (
        <Html center position={[0, node.visual.radius + 0.55, 0]} className="node-label-wrap">
          <button className={`node-label ${selected ? "selected" : ""}`} type="button" onClick={() => onSelect(node)}>
            <span>{t(node.label, locale)}</span>
            {node.authorship === "contribution" ? <small>contribution</small> : null}
          </button>
        </Html>
      ) : null}
    </group>
  );
}

function NodePrimitive({
  node,
  color,
  accent,
  selected,
}: {
  node: PortfolioNode;
  color: string;
  accent: string;
  selected: boolean;
}) {
  const emissive = selected ? node.visual.emissiveStrength + 0.55 : node.visual.emissiveStrength;

  if (node.visual.kind === "sun-core") {
    return (
      <group>
        <mesh scale={1.9}>
          <sphereGeometry args={[node.visual.radius * 0.78, 48, 48]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={0.07}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh scale={1.38}>
          <sphereGeometry args={[node.visual.radius * 0.78, 48, 48]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[node.visual.radius * 0.78, 64, 64]} />
          <meshStandardMaterial color="#CFFAFE" emissive={color} emissiveIntensity={1.45} roughness={0.28} metalness={0.12} />
        </mesh>
        <mesh scale={1.18}>
          <sphereGeometry args={[node.visual.radius * 0.78, 64, 64]} />
          <meshBasicMaterial color={accent} transparent opacity={0.1} depthWrite={false} />
        </mesh>
        {[0, 1, 2].map((ring) => (
          <mesh key={ring} rotation={[Math.PI / 2.3, ring * 0.9, ring * 0.36]}>
            <torusGeometry args={[node.visual.radius * (1 + ring * 0.16), 0.012, 8, 132]} />
            <meshStandardMaterial color={ring % 2 ? accent : color} emissive={ring % 2 ? accent : color} emissiveIntensity={0.92} />
          </mesh>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[node.visual.radius * 0.52, 0.006, 8, 96]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.48} />
        </mesh>
      </group>
    );
  }

  if (node.visual.kind === "space-station") {
    return (
      <group>
        <mesh>
          <boxGeometry args={[1.15, 0.42, 0.72]} />
          <meshStandardMaterial color={node.visual.secondaryColor} emissive={color} emissiveIntensity={emissive} roughness={0.35} />
        </mesh>
        <mesh position={[0.86, 0, 0]}>
          <boxGeometry args={[0.18, 0.9, 0.08]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[-0.86, 0, 0]}>
          <boxGeometry args={[0.18, 0.9, 0.08]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.85} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.88, 0.035, 12, 72]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.75} />
        </mesh>
      </group>
    );
  }

  if (node.visual.kind === "star-cluster" || node.visual.kind === "comet-field") {
    return (
      <group>
        {Array.from({ length: node.visual.kind === "star-cluster" ? 9 : 6 }, (_, index) => (
          <mesh
            key={index}
            position={[
              Math.cos(index * 1.7) * 0.55,
              Math.sin(index * 1.13) * 0.38,
              Math.sin(index * 1.9) * 0.5,
            ]}
          >
            <sphereGeometry args={[node.visual.radius * (index === 0 ? 0.28 : 0.16), 18, 18]} />
            <meshStandardMaterial color={index % 2 ? color : accent} emissive={index % 2 ? color : accent} emissiveIntensity={emissive} />
          </mesh>
        ))}
      </group>
    );
  }

  if (node.visual.kind === "asteroid") {
    return (
      <mesh>
        <icosahedronGeometry args={[node.visual.radius, 1]} />
        <meshStandardMaterial color={node.visual.primaryColor} emissive={accent} emissiveIntensity={emissive} roughness={0.85} />
      </mesh>
    );
  }

  if (node.visual.kind === "beacon") {
    return (
      <group>
        <mesh>
          <cylinderGeometry args={[0.18, 0.34, 1.3, 24]} />
          <meshStandardMaterial color={node.visual.secondaryColor} emissive={color} emissiveIntensity={emissive} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <sphereGeometry args={[0.28, 28, 28]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh scale={selected ? 1.34 : 1.22}>
        <sphereGeometry args={[node.visual.radius, 32, 32]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={selected ? 0.13 : 0.075}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[node.visual.radius, 42, 42]} />
        <meshStandardMaterial
          color={color}
          emissive={node.visual.secondaryColor}
          emissiveIntensity={emissive}
          roughness={0.52}
          metalness={0.05}
        />
      </mesh>
      {node.visual.hasRings ? (
        <mesh rotation={[Math.PI / 2.1, 0.3, 0]}>
          <torusGeometry args={[node.visual.radius * 1.45, 0.025, 10, 96]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.65} />
        </mesh>
      ) : null}
      {[0.62, 0.84, 1.08].map((band, index) => (
        <mesh key={band} rotation={[Math.PI / 2 + index * 0.22, 0.2 + index * 0.28, index * 0.38]}>
          <torusGeometry args={[node.visual.radius * band, 0.005, 6, 84]} />
          <meshBasicMaterial
            color={index % 2 === 0 ? accent : color}
            transparent
            opacity={0.22 - index * 0.045}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
      {node.visual.hasAtmosphere ? (
        <mesh scale={1.12}>
          <sphereGeometry args={[node.visual.radius, 42, 42]} />
          <meshBasicMaterial color={accent} transparent opacity={0.08} depthWrite={false} />
        </mesh>
      ) : null}
      {selected ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[node.visual.radius * 1.85, 0.01, 8, 112]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.42} />
        </mesh>
      ) : null}
    </group>
  );
}

function CosmosOverlay() {
  const { locale } = useLocale();
  const router = useRouter();
  const isOpen = useCosmosStore((state) => state.isOverlayOpen);
  const currentNodeId = useCosmosStore((state) => state.currentNodeId);
  const closeOverlay = useCosmosStore((state) => state.closeOverlay);
  const goBack = useCosmosStore((state) => state.goBack);
  const node = nodeMap.get(currentNodeId);

  if (!node) return null;

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.aside
          className="cosmos-overlay cosmos-inspector"
          initial={{ opacity: 0, x: 36 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 36 }}
          transition={{ duration: 0.28 }}
          aria-live="polite"
        >
          <div className="overlay-actions">
            <button
              type="button"
              onClick={() => {
                goBack();
                router.back();
              }}
            >
              <ArrowLeft aria-hidden="true" size={16} />
              {locale === "en" ? "Back" : "Quay lại"}
            </button>
            <button type="button" onClick={closeOverlay} aria-label="Close">
              <X aria-hidden="true" size={16} />
            </button>
          </div>
          <p className="eyebrow">{locale === "en" ? "Mission inspector" : "Bảng nhiệm vụ"} · {t(node.eyebrow, locale)}</p>
          <h2>{t(node.label, locale)}</h2>
          <p>{t(node.inspectorSummary ?? node.summary, locale)}</p>
          {node.authorship === "contribution" ? (
            <p className="authorship-note">
              {locale === "en"
                ? "Contribution and active fork work, not marketed as an original personal product."
                : "Đóng góp và fork đang làm, không quảng bá như sản phẩm cá nhân gốc."}
            </p>
          ) : null}
          <div className="overlay-links">
            <a href={node.route}>
              <ExternalLink aria-hidden="true" size={16} />
              {locale === "en" ? "Open page" : "Mở trang"}
            </a>
            {node.section === "contact" ? (
              <a href={`mailto:${siteIdentity.contacts.email}`}>
                <Mail aria-hidden="true" size={16} />
                Email
              </a>
            ) : null}
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
