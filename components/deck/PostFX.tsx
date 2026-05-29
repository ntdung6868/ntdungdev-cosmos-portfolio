"use client";

import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Vector2 } from "three";

export function PostFX() {
  return (
    <EffectComposer multisampling={0}>
      {/* strong, soft bloom so emissive cores read as real light */}
      <Bloom
        intensity={1.55}
        luminanceThreshold={0.08}
        luminanceSmoothing={0.5}
        mipmapBlur
        radius={0.85}
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={new Vector2(0.0009, 0.0009)}
      />
      {/* fine film grain for a cinematic, non-digital surface */}
      <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.16} />
      <Vignette eskil={false} offset={0.2} darkness={0.95} />
    </EffectComposer>
  );
}
