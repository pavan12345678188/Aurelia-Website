'use client';

import React from 'react';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { LIGHTING_PRESETS, type LightingPresetId } from '@/lib/3d/asset-manifest';

interface LightingStudioProps {
  preset: LightingPresetId;
  showShadowPlane?: boolean;
  shadowY?: number;
  transparentBackground?: boolean;
}

export function LightingStudio({
  preset,
  showShadowPlane = true,
  shadowY = -1.12,
  transparentBackground = false,
}: LightingStudioProps) {
  const cfg = LIGHTING_PRESETS[preset];

  return (
    <>
      {!transparentBackground && <color attach="background" args={[cfg.backgroundHex]} />}
      <ambientLight intensity={cfg.ambientIntensity} />

      <directionalLight
        position={[4.5, 6.5, 4.5]}
        intensity={cfg.keyLightIntensity}
        color={cfg.keyLightColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      <spotLight
        position={[-4.5, 4.0, -3.5]}
        angle={0.55}
        penumbra={0.8}
        intensity={cfg.rimLightIntensity * 4}
        color={cfg.rimLightColor}
      />

      <pointLight
        position={[0, -2.5, 3.5]}
        intensity={cfg.fillLightIntensity * 2.5}
        color={cfg.fillLightColor}
      />

      {/* Procedural studio softbox environment — zero external HDRI fetch failures */}
      <Environment resolution={256} frames={1} environmentIntensity={cfg.envIntensity}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          {/* Main overhead softbox */}
          <Lightformer
            form="rect"
            intensity={preset === 'natural-daylight' ? 3.2 : 2.6}
            color={cfg.keyLightColor}
            scale={[10, 5, 1]}
            position={[0, 5, -2]}
            target={[0, 0, 0]}
          />
          {/* Left champagne / daylight strip */}
          <Lightformer
            form="rect"
            intensity={preset === 'warm-golden' ? 3.4 : 2.2}
            color={cfg.rimLightColor}
            scale={[2, 9, 1]}
            position={[-6, 1, 2]}
            target={[0, 0, 0]}
          />
          {/* Right specular kicker for diamond facet fire */}
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#FFFFFF"
            scale={3.5}
            position={[6, 2, 1]}
            target={[0, 0, 0]}
          />
          {/* Subtle lower bounce */}
          <Lightformer
            form="rect"
            intensity={0.9}
            color={cfg.fillLightColor}
            scale={[8, 8, 1]}
            position={[0, -5, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </group>
      </Environment>

      {showShadowPlane && (
        <ContactShadows
          position={[0, shadowY, 0]}
          opacity={preset === 'luxury-dark' ? 0.55 : 0.42}
          scale={7.5}
          blur={2.4}
          far={3.5}
          resolution={256}
          frames={1}
          color="#020204"
        />
      )}
    </>
  );
}
