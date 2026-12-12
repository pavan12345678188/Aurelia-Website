'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Center, OrbitControls, PerformanceMonitor, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  RotateCcw,
  RotateCw,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  LIGHTING_PRESETS,
  type GemstoneId,
  type LightingPresetId,
  type MetalId,
} from '@/lib/3d/asset-manifest';
import { applyJewelleryMaterials } from '@/lib/3d/pbr-materials';
import { LightingStudio } from '@/components/three/LightingStudio';
import { WebGLErrorBoundary, isWebGLAvailable } from '@/components/three/WebGLGuard';

export type CameraAngleId = 'signature' | 'macro' | 'profile' | 'top';

const CAMERA_ANGLES: Record<
  CameraAngleId,
  { label: string; position: [number, number, number]; target: [number, number, number] }
> = {
  signature: { label: 'Signature', position: [2.5, 2.0, 3.35], target: [0, 0.25, 0] },
  macro: { label: 'Macro Detail', position: [0.65, 1.65, 1.45], target: [0, 0.85, 0] },
  profile: { label: 'Side Profile', position: [3.6, 0.8, 0.15], target: [0, 0.25, 0] },
  top: { label: 'Crown View', position: [0.05, 3.85, 0.35], target: [0, 0.2, 0] },
};

interface LoadedModelProps {
  glbPath: string;
  secondaryGlbPath?: string;
  metalId: MetalId;
  gemstoneId: GemstoneId;
  scale?: number;
}

function JewelleryModelAssembly({
  glbPath,
  secondaryGlbPath,
  metalId,
  gemstoneId,
  scale = 1,
}: LoadedModelProps) {
  const primaryGltf = useGLTF(glbPath);
  const secondaryGltf = useGLTF(secondaryGlbPath || glbPath);

  const primaryClone = useMemo(() => primaryGltf.scene.clone(true), [primaryGltf.scene]);
  const secondaryClone = useMemo(
    () => (secondaryGlbPath ? secondaryGltf.scene.clone(true) : null),
    [secondaryGlbPath, secondaryGltf.scene]
  );

  useEffect(() => {
    const disposePrimary = applyJewelleryMaterials(primaryClone, metalId, gemstoneId);
    const disposeSecondary = secondaryClone
      ? applyJewelleryMaterials(secondaryClone, metalId, gemstoneId)
      : undefined;
    return () => {
      disposePrimary();
      disposeSecondary?.();
    };
  }, [primaryClone, secondaryClone, metalId, gemstoneId]);

  return (
    <Center>
      <group scale={scale}>
        <primitive object={primaryClone} />
        {secondaryClone && <primitive object={secondaryClone} />}
      </group>
    </Center>
  );
}

interface CameraRigProps {
  angle: CameraAngleId;
  zoomStep: number;
  autoRotate: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

function CameraController({ angle, zoomStep, autoRotate, controlsRef }: CameraRigProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_ANGLES[angle].position));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_ANGLES[angle].target));
  const transitioning = useRef(false);

  useEffect(() => {
    const base = new THREE.Vector3(...CAMERA_ANGLES[angle].position);
    const target = new THREE.Vector3(...CAMERA_ANGLES[angle].target);
    const dir = base.clone().sub(target);
    const factor = Math.max(0.5, Math.min(1.6, 1 - zoomStep * 0.14));
    desiredPos.current.copy(target).add(dir.multiplyScalar(factor));
    desiredTarget.current.copy(target);
    transitioning.current = true;
  }, [angle, zoomStep]);

  useFrame((_, delta) => {
    if (!transitioning.current) return;
    const speed = Math.min(1, delta * 5.5);
    camera.position.lerp(desiredPos.current, speed);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, speed);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.02) {
      transitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      autoRotate={autoRotate}
      autoRotateSpeed={1.1}
      minDistance={1.15}
      maxDistance={6.2}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI * 0.85}
    />
  );
}

export interface GLBJewelleryViewerProps {
  glbPath: string;
  secondaryGlbPath?: string;
  metalId: MetalId;
  gemstoneId: GemstoneId;
  lightingPreset: LightingPresetId;
  onLightingChange?: (preset: LightingPresetId) => void;
  title?: string;
  heightClass?: string;
  modelScale?: number;
  showLightingBar?: boolean;
}

export function GLBJewelleryViewer({
  glbPath,
  secondaryGlbPath,
  metalId,
  gemstoneId,
  lightingPreset,
  onLightingChange,
  title,
  heightClass = 'h-[420px] sm:h-[500px]',
  modelScale = 1.15,
  showLightingBar = true,
}: GLBJewelleryViewerProps) {
  const [angle, setAngle] = useState<CameraAngleId>('signature');
  const [zoomStep, setZoomStep] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [dpr, setDpr] = useState<[number, number]>([1, 2]);
  const [webglReady] = useState(() => isWebGLAvailable());
  const [loadedAssetKey, setLoadedAssetKey] = useState<string | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const activeAssetKey = `${glbPath}::${secondaryGlbPath ?? ''}`;
  const modelLoaded = loadedAssetKey === activeAssetKey;

  const handleReset = () => {
    setAngle('signature');
    setZoomStep(0);
    setAutoRotate(true);
  };

  if (!webglReady) {
    return (
      <div className={`flex w-full items-center justify-center border border-champagne/20 bg-obsidian-elevated p-8 text-center ${heightClass}`}>
        <div>
          <p className="font-editorial text-2xl text-ivory">Interactive 3D Fallback Active</p>
          <p className="mt-2 max-w-md text-xs text-platinum-muted">
            WebGL is unavailable in this environment. Product specifications and configuration controls remain accessible.
          </p>
        </div>
      </div>
    );
  }

  return (
    <WebGLErrorBoundary>
      <div className="overflow-hidden border border-champagne/15 bg-obsidian-elevated">
        <div className={`relative w-full ${heightClass}`}>
          <Canvas
            shadows
            dpr={dpr}
            camera={{ position: CAMERA_ANGLES.signature.position, fov: 36, near: 0.1, far: 40 }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: LIGHTING_PRESETS[lightingPreset].exposure,
            }}
            onCreated={() => setLoadedAssetKey(activeAssetKey)}
          >
            <PerformanceMonitor
              onDecline={() => setDpr([1, 1.35])}
              onIncline={() => setDpr([1, 2])}
            />
            <LightingStudio preset={lightingPreset} />
            <Suspense fallback={null}>
              <ModelReadyNotifier onReady={() => setLoadedAssetKey(activeAssetKey)}>
                <JewelleryModelAssembly
                  glbPath={glbPath}
                  secondaryGlbPath={secondaryGlbPath}
                  metalId={metalId}
                  gemstoneId={gemstoneId}
                  scale={modelScale}
                />
              </ModelReadyNotifier>
            </Suspense>
            <CameraController
              angle={angle}
              zoomStep={zoomStep}
              autoRotate={autoRotate}
              controlsRef={controlsRef}
            />
          </Canvas>

          {!modelLoaded && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-obsidian/80 backdrop-blur-sm">
              <div className="h-8 w-8 animate-spin rounded-full border border-champagne/25 border-t-champagne" />
              <p className="mt-3 text-[11px] tracking-[0.2em] text-champagne uppercase">
                Loading 3D Model
              </p>
            </div>
          )}

          {/* Minimal Top HUD */}
          <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
            <div>
              {title && (
                <p className="text-[11px] tracking-[0.2em] text-champagne uppercase">
                  {title}
                </p>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-1 border border-white/10 bg-obsidian/70 px-1.5 py-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setZoomStep((z) => Math.min(3, z + 1))}
                aria-label="Zoom in"
                className="p-1.5 text-platinum transition hover:text-champagne"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomStep((z) => Math.max(-2, z - 1))}
                aria-label="Zoom out"
                className="p-1.5 text-platinum transition hover:text-champagne"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                aria-label={autoRotate ? 'Pause auto rotation' : 'Resume auto rotation'}
                className={`p-1.5 transition ${
                  autoRotate ? 'text-champagne-bright' : 'text-platinum hover:text-champagne'
                }`}
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset camera view"
                className="p-1.5 text-platinum transition hover:text-champagne"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Architectural Camera & Lighting Controls Below Viewport */}
        <div className="border-t border-white/10 bg-obsidian px-4 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              {(Object.keys(CAMERA_ANGLES) as CameraAngleId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setAngle(id);
                    if (id === 'macro') setAutoRotate(false);
                  }}
                  className={`border-b pb-0.5 text-[11px] tracking-[0.14em] uppercase transition ${
                    angle === id
                      ? 'border-champagne text-champagne-bright'
                      : 'border-transparent text-platinum-muted hover:text-ivory'
                  }`}
                >
                  {CAMERA_ANGLES[id].label}
                </button>
              ))}
            </div>

            <span className="text-[10px] tracking-[0.16em] text-platinum-muted uppercase">
              Drag 360° · Scroll to zoom
            </span>
          </div>

          {showLightingBar && onLightingChange && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2.5">
              <div className="flex items-center gap-2 text-[11px] text-platinum-muted">
                <Sun className="h-3.5 w-3.5 text-champagne" />
                <span className="tracking-[0.16em] text-champagne uppercase">Light Studio</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {(Object.keys(LIGHTING_PRESETS) as LightingPresetId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onLightingChange(id)}
                    className={`border-b pb-0.5 text-[11px] transition ${
                      lightingPreset === id
                        ? 'border-champagne text-ivory'
                        : 'border-transparent text-platinum-muted hover:text-champagne'
                    }`}
                  >
                    {LIGHTING_PRESETS[id].label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}

function ModelReadyNotifier({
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
