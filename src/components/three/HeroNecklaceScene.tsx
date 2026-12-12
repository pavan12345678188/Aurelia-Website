'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Center, Float, OrbitControls, PerformanceMonitor, Sparkles, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { HERO_NECKLACE_ASSET } from '@/lib/3d/asset-manifest';
import { applyJewelleryMaterials } from '@/lib/3d/pbr-materials';
import { LightingStudio } from '@/components/three/LightingStudio';
import { WebGLErrorBoundary, isWebGLAvailable } from '@/components/three/WebGLGuard';

interface NecklaceActorProps {
  scrollProgress: number;
  reducedMotion: boolean;
}

function NecklaceActor({ scrollProgress, reducedMotion }: NecklaceActorProps) {
  const gltf = useGLTF(HERO_NECKLACE_ASSET.glbPath);
  const sceneClone = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const groupRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useEffect(() => {
    const dispose = applyJewelleryMaterials(sceneClone, 'yellow-gold', 'diamond');
    return dispose;
  }, [sceneClone]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (reducedMotion) {
      groupRef.current.rotation.set(0.32, 0.15, 0);
      return;
    }
    const t = state.clock.elapsedTime;
    const targetRotY = Math.sin(t * 0.24) * 0.26 + pointer.x * 0.22 + scrollProgress * 0.8;
    const targetRotX = 0.34 + pointer.y * 0.1 - scrollProgress * 0.16;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, Math.min(1, delta * 3));
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, Math.min(1, delta * 3));
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.2}
      rotationIntensity={reducedMotion ? 0 : 0.1}
      floatIntensity={reducedMotion ? 0 : 0.2}
    >
      <group ref={groupRef} scale={0.94} position={[0, 0.1, 0]}>
        <Center>
          <primitive object={sceneClone} />
        </Center>
      </group>
    </Float>
  );
}

export function HeroNecklaceScene({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const [dpr, setDpr] = useState<[number, number]>([1, 2]);
  const [webglReady] = useState(() => isWebGLAvailable());
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!webglReady) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8 text-center">
        <div>
          <p className="font-editorial text-2xl text-ivory">Aurelia 3D Showcase</p>
          <p className="mt-2 text-xs text-platinum-muted">
            WebGL rendering is unavailable in this browser context.
          </p>
        </div>
      </div>
    );
  }

  return (
    <WebGLErrorBoundary
      fallbackTitle="3D Necklace Studio Unavailable"
      fallbackSubtitle="Unable to initialise WebGL in this browser session."
    >
      <div className="relative h-full w-full">
        <Canvas
          shadows
          dpr={dpr}
          camera={{ position: [0.3, 1.45, 5.4], fov: 34, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <PerformanceMonitor
            onDecline={() => setDpr([1, 1.35])}
            onIncline={() => setDpr([1, 2])}
          />
          <LightingStudio preset="luxury-dark" showShadowPlane shadowY={-1.42} />

          {!reducedMotion && (
            <Sparkles
              count={36}
              scale={[5.5, 4.2, 4.5]}
              size={1.4}
              speed={0.22}
              opacity={0.38}
              color="#E5C98B"
            />
          )}

          <Suspense fallback={null}>
            <NecklaceReady onReady={() => setLoaded(true)}>
              <NecklaceActor scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
            </NecklaceReady>
          </Suspense>

          <OrbitControls
            makeDefault
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.05}
            minPolarAngle={Math.PI * 0.25}
            maxPolarAngle={Math.PI * 0.72}
          />
        </Canvas>

        {!loaded && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-obsidian/75">
            <div className="h-8 w-8 animate-spin rounded-full border border-champagne/25 border-t-champagne" />
            <p className="mt-3 text-[11px] tracking-[0.22em] text-champagne uppercase">
              Suspending Diamond Haar
            </p>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-between px-4 text-[10px] tracking-[0.18em] text-platinum-muted/80 uppercase">
          <span>Drag to rotate 360°</span>
          <span>Demonstration 3D GLB</span>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}

function NecklaceReady({
  children,
  onReady,
}: {
  children: React.ReactNode;
  onReady: () => void;
}) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return <>{children}</>;
}
