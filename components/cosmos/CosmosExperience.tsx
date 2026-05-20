"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, Stars } from "@react-three/drei";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { portfolioNodes, type PortfolioNode } from "@/content/portfolio";
import { useLocale } from "@/components/layout/LocaleProvider";
import { isLikelyMobile } from "@/lib/device";
import { t } from "@/lib/i18n";
import { useCosmosStore } from "@/stores/cosmosStore";

type CosmosExperienceProps = {
  initialFocusId: string;
  isDeepLink: boolean;
};

const nodeMap = new Map(portfolioNodes.map((node) => [node.id, node]));
const sceneNodes = portfolioNodes.filter((node) => node.nodeRole !== "identity-core");

export default function CosmosExperience({ initialFocusId, isDeepLink }: CosmosExperienceProps) {
  const currentNodeId = useCosmosStore((state) => state.currentNodeId);
  const setCurrentNode = useCosmosStore((state) => state.setCurrentNode);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(isLikelyMobile());
    setCurrentNode(initialFocusId);
  }, [initialFocusId, setCurrentNode]);

  return (
    <div className={`cosmos-canvas-wrap ${isDeepLink ? "is-focused" : ""}`}>
      <Canvas
        dpr={isMobile ? [1, 1.15] : [1, 1.6]}
        camera={{ position: [0, 3.2, 13], fov: isMobile ? 54 : 48, near: 0.1, far: 120 }}
        gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = isMobile ? 0.95 : 1.08;
        }}
      >
        <color attach="background" args={["#05070d"]} />
        <fog attach="fog" args={["#05070d", 18, 64]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[0, 4, 1]} intensity={8} color="#22d3ee" distance={32} />
        <pointLight position={[9, 4, -8]} intensity={2.6} color="#6366f1" distance={46} />
        <Stars radius={58} depth={34} count={isMobile ? 900 : 3200} factor={3.8} saturation={0.18} fade speed={0.18} />
        <CameraRig currentNodeId={currentNodeId} isMobile={isMobile} isDeepLink={isDeepLink} />
        <NebulaSheets isMobile={isMobile} />
        <OrbitSystem isMobile={isMobile} />
        <IdentityCore />
        {sceneNodes.map((node) => (
          <CosmosNode key={node.id} node={node} selected={node.id === currentNodeId} isMobile={isMobile} />
        ))}
      </Canvas>
    </div>
  );
}

function CameraRig({
  currentNodeId,
  isMobile,
  isDeepLink,
}: {
  currentNodeId: string;
  isMobile: boolean;
  isDeepLink: boolean;
}) {
  const { camera, pointer, scene } = useThree();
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

    const position = new THREE.Vector3(...node.cameraWaypoint.position);
    const target = new THREE.Vector3(...node.cameraWaypoint.target);
    const cameraEase = isMobile ? 1.6 : 2.2;
    const keySpeed = isMobile ? 1.1 : 2;

    if (keys.current.has("w")) freeOffset.current.z -= delta * keySpeed;
    if (keys.current.has("s")) freeOffset.current.z += delta * keySpeed;
    if (keys.current.has("a")) freeOffset.current.x -= delta * keySpeed;
    if (keys.current.has("d")) freeOffset.current.x += delta * keySpeed;
    freeOffset.current.multiplyScalar(0.96);

    const parallax = isMobile ? 0.12 : 0.38;
    position.x += pointer.x * parallax;
    position.y += pointer.y * parallax * 0.5;
    if (!isDeepLink && currentNodeId === "identity-core") {
      position.z += Math.sin(state.clock.elapsedTime * 0.22) * 0.35;
    }

    camera.position.lerp(position.add(freeOffset.current), 1 - Math.exp(-delta * cameraEase));
    lookAt.current.lerp(target, 1 - Math.exp(-delta * 2.8));
    camera.lookAt(lookAt.current);
    if ("fov" in camera) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, node.cameraWaypoint.fov, 1 - Math.exp(-delta * 1.8));
      camera.updateProjectionMatrix();
    }
    scene.rotation.y += delta * 0.003;
  });

  return null;
}

function IdentityCore() {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.16;
    group.current.rotation.z += delta * 0.035;
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      <mesh>
        <icosahedronGeometry args={[1.25, 5]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.15}
          roughness={0.42}
          metalness={0.08}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.3, 0, 0]}>
        <torusGeometry args={[1.7, 0.012, 16, 128]} />
        <meshBasicMaterial color="#a3e635" transparent opacity={0.52} />
      </mesh>
      <mesh rotation={[Math.PI / 2, Math.PI / 3.3, 0]}>
        <torusGeometry args={[2.08, 0.008, 16, 128]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.42} />
      </mesh>
    </group>
  );
}

function CosmosNode({
  node,
  selected,
  isMobile,
}: {
  node: PortfolioNode;
  selected: boolean;
  isMobile: boolean;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const setCurrentNode = useCosmosStore((state) => state.setCurrentNode);
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    if (node.visual.kind === "asteroid") return <dodecahedronGeometry args={[node.visual.radius, 1]} />;
    if (node.visual.kind === "space-station") return <boxGeometry args={[node.visual.radius * 1.4, node.visual.radius * 0.7, node.visual.radius * 1.4]} />;
    if (node.visual.kind === "star-cluster") return <icosahedronGeometry args={[node.visual.radius * 0.74, 2]} />;
    return <sphereGeometry args={[node.visual.radius, 32, 32]} />;
  }, [node.visual.kind, node.visual.radius]);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (node.nodeRole === "contribution" ? 0.18 : 0.11);
      meshRef.current.rotation.x += delta * 0.025;
      const pulse = selected ? Math.sin(state.clock.elapsedTime * 2.4) * 0.06 + 1.08 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(pulse, pulse, pulse), 0.08);
    }
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.1;
  });

  const openNode = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    setCurrentNode(node.id);
    router.push(node.route, { scroll: false });
  };

  return (
    <group position={node.scenePosition} scale={node.sceneScale}>
      <mesh ref={meshRef} onClick={openNode} onPointerOver={(event) => event.stopPropagation()}>
        {geometry}
        <meshStandardMaterial
          color={node.visual.primaryColor}
          emissive={node.visual.accentColor}
          emissiveIntensity={selected ? node.visual.emissiveStrength + 0.35 : node.visual.emissiveStrength}
          roughness={node.visual.kind === "asteroid" ? 0.88 : 0.48}
          metalness={node.visual.kind === "space-station" ? 0.45 : 0.08}
        />
      </mesh>

      {node.visual.hasAtmosphere ? (
        <mesh scale={1.2}>
          <sphereGeometry args={[node.visual.radius, 32, 32]} />
          <meshBasicMaterial color={node.visual.primaryColor} transparent opacity={selected ? 0.16 : 0.08} />
        </mesh>
      ) : null}

      {node.visual.hasRings || selected ? (
        <mesh ref={ringRef} rotation={[Math.PI / 2.12, 0, 0]}>
          <torusGeometry args={[node.visual.radius * 1.55, 0.012, 12, 96]} />
          <meshBasicMaterial color={selected ? "#f8fafc" : node.visual.accentColor} transparent opacity={selected ? 0.62 : 0.3} />
        </mesh>
      ) : null}

      {!isMobile && (selected || node.nodeRole === "primary-section") ? (
        <Html center distanceFactor={8} position={[0, node.visual.radius + 0.42, 0]} className="cosmos-label">
          <span>{t(node.shortLabel ?? node.label, locale)}</span>
        </Html>
      ) : null}
    </group>
  );
}

function OrbitSystem({ isMobile }: { isMobile: boolean }) {
  const orbitRadii = isMobile ? [4.3, 6.7, 9.2] : [4.4, 7.2, 10.6, 15.2];

  return (
    <group>
      {orbitRadii.map((radius, index) => (
        <mesh key={radius} rotation={[Math.PI / 2, 0, index * 0.18]}>
          <torusGeometry args={[radius, 0.0035, 8, 180]} />
          <meshBasicMaterial color={index === orbitRadii.length - 1 ? "#64748b" : "#22d3ee"} transparent opacity={index === orbitRadii.length - 1 ? 0.18 : 0.16} />
        </mesh>
      ))}
    </group>
  );
}

function NebulaSheets({ isMobile }: { isMobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.z += delta * 0.0018;
  });

  if (isMobile) return null;

  return (
    <group ref={group}>
      {[
        { color: "#22d3ee", position: [-12, 5, -22], scale: [22, 4.2, 1] },
        { color: "#6366f1", position: [12, -4, -28], scale: [30, 5.2, 1] },
        { color: "#a3e635", position: [2, 8, -34], scale: [36, 5.8, 1] },
      ].map((sheet) => (
        <mesh key={sheet.color} position={sheet.position as [number, number, number]} scale={sheet.scale as [number, number, number]}>
          <planeGeometry args={[1, 1, 1, 1]} />
          <meshBasicMaterial color={sheet.color} transparent opacity={0.055} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
