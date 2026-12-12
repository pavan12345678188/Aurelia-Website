'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Center, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  Camera,
  CameraOff,
  Move,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { applyJewelleryMaterials } from '@/lib/3d/pbr-materials';
import { LightingStudio } from '@/components/three/LightingStudio';
import { WebGLErrorBoundary } from '@/components/three/WebGLGuard';
import type { GemstoneId, MetalId } from '@/lib/3d/asset-manifest';

const TRYON_PIECES = [
  {
    id: 'necklace',
    label: 'Aurelia Heritage Diamond Haar',
    glbPath: '/models/aurelia-eternity-necklace.glb',
    defaultPos: { x: 0, y: -10 },
    defaultScale: 0.95,
  },
  {
    id: 'ring',
    label: 'Aarohi Cathedral Solitaire',
    glbPath: '/models/ring-solitaire.glb',
    secondaryGlbPath: '/models/gem-round.glb',
    defaultPos: { x: 0, y: 12 },
    defaultScale: 0.72,
  },
  {
    id: 'earring',
    label: 'Chandni Pear Drop Earrings',
    glbPath: '/models/earring-drop.glb',
    defaultPos: { x: 0, y: 0 },
    defaultScale: 0.85,
  },
  {
    id: 'bangle',
    label: 'Kangan Sculpted Gold Bangle',
    glbPath: '/models/bangle-sculpted.glb',
    defaultPos: { x: 0, y: 15 },
    defaultScale: 0.85,
  },
];

function TransparentJewelleryOverlay({
  glbPath,
  secondaryGlbPath,
  metalId,
  gemstoneId,
  scale,
}: {
  glbPath: string;
  secondaryGlbPath?: string;
  metalId: MetalId;
  gemstoneId: GemstoneId;
  scale: number;
}) {
  const gltf = useGLTF(glbPath);
  const secGltf = useGLTF(secondaryGlbPath || glbPath);

  const clone = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const secClone = useMemo(
    () => (secondaryGlbPath ? secGltf.scene.clone(true) : null),
    [secondaryGlbPath, secGltf.scene]
  );

  useEffect(() => {
    const d1 = applyJewelleryMaterials(clone, metalId, gemstoneId);
    const d2 = secClone ? applyJewelleryMaterials(secClone, metalId, gemstoneId) : undefined;
    return () => {
      d1();
      d2?.();
    };
  }, [clone, secClone, metalId, gemstoneId]);

  return (
    <Center>
      <group scale={scale}>
        <primitive object={clone} />
        {secClone && <primitive object={secClone} />}
      </group>
    </Center>
  );
}

export function VirtualTryOnClient() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [capabilities, setCapabilities] = useState<{
    hasGetUserMedia: boolean;
    hasWebXR: boolean;
    webXRImmersiveAR: boolean;
  }>({
    hasGetUserMedia: false,
    hasWebXR: false,
    webXRImmersiveAR: false,
  });

  const [cameraStatus, setCameraStatus] = useState<
    'idle' | 'requesting' | 'active' | 'denied' | 'unsupported'
  >('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedPieceId, setSelectedPieceId] = useState(TRYON_PIECES[0].id);
  const [metalId, setMetalId] = useState<MetalId>('yellow-gold');
  const [gemstoneId, setGemstoneId] = useState<GemstoneId>('diamond');
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(-10);
  const [scale, setScale] = useState(0.95);

  const selectedPiece =
    TRYON_PIECES.find((p) => p.id === selectedPieceId) ?? TRYON_PIECES[0];

  useEffect(() => {
    let mounted = true;
    const checkCapabilities = async () => {
      const hasMedia =
        typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
      const hasXR = typeof navigator !== 'undefined' && 'xr' in navigator;
      let arSupported = false;
      if (hasXR && navigator.xr) {
        try {
          arSupported = await navigator.xr.isSessionSupported('immersive-ar');
        } catch {
          arSupported = false;
        }
      }
      if (mounted) {
        setCapabilities({
          hasGetUserMedia: hasMedia,
          hasWebXR: hasXR,
          webXRImmersiveAR: arSupported,
        });
      }
    };
    checkCapabilities();

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCameraWithConsent = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraStatus('unsupported');
      setErrorMessage('This browser does not expose navigator.mediaDevices.getUserMedia.');
      return;
    }

    setCameraStatus('requesting');
    setErrorMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraStatus('active');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Camera access was declined or unavailable.';
      setCameraStatus('denied');
      setErrorMessage(message);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStatus('idle');
  };

  const handleSelectPiece = (pieceId: string) => {
    const piece = TRYON_PIECES.find((p) => p.id === pieceId);
    if (!piece) return;
    setSelectedPieceId(pieceId);
    setOffsetX(piece.defaultPos.x);
    setOffsetY(piece.defaultPos.y);
    setScale(piece.defaultScale);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 border-b border-champagne/15 pb-6">
        <p className="text-xs tracking-[0.24em] text-champagne uppercase">
          AR-Ready Architecture · Explicit Consent Boundary
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-ivory sm:text-5xl">
          Virtual Jewellery Try-On Studio
        </h1>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-platinum-muted sm:text-sm">
          Preview 3D GLB jewellery overlays in a privacy-first camera viewport. Camera access is never triggered automatically—it activates only when you click below, with transparent WebXR readiness telemetry.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Try-On Viewport */}
        <div className="lg:col-span-8">
          <div className="relative h-[440px] overflow-hidden rounded-2xl border border-champagne/25 bg-obsidian-elevated sm:h-[540px]">
            {/* Live Camera Feed (when user explicitly consents) */}
            <video
              ref={videoRef}
              playsInline
              muted
              className={`absolute inset-0 h-full w-full -scale-x-100 object-cover transition-opacity ${
                cameraStatus === 'active' ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Idle / Fallback Consent Gate */}
            {cameraStatus !== 'active' && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-obsidian-elevated/85 p-6 text-center backdrop-blur-[2px]">
                <div className="rounded-full border border-champagne/30 bg-champagne/10 p-4">
                  <Camera className="h-7 w-7 text-champagne" />
                </div>
                <h2 className="mt-4 font-editorial text-2xl text-ivory">
                  {cameraStatus === 'denied'
                    ? 'Camera Permission Declined or Unavailable'
                    : 'Camera Preview Requires Your Explicit Permission'}
                </h2>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-platinum-muted">
                  {errorMessage ??
                    'Video frames remain strictly inside your browser session and are never uploaded or stored. Grant camera access only if you wish to test live jewellery placement.'}
                </p>

                <button
                  type="button"
                  onClick={startCameraWithConsent}
                  disabled={cameraStatus === 'requesting'}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-champagne px-6 py-3 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase transition hover:bg-champagne-bright disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                  {cameraStatus === 'requesting'
                    ? 'Requesting Browser Permission...'
                    : 'Enable Camera Preview'}
                </button>
              </div>
            )}

            {/* Transparent 3D GLB Overlay */}
            <div
              className={`absolute inset-0 ${
                cameraStatus === 'active' ? 'z-10 pointer-events-auto' : 'z-0 pointer-events-none opacity-45'
              }`}
              style={{
                transform: `translate(${offsetX}%, ${offsetY}%)`,
              }}
            >
              <WebGLErrorBoundary>
                <Canvas
                  dpr={[1, 1.75]}
                  camera={{ position: [0, 0.4, 4.2], fov: 36 }}
                  gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
                >
                  <LightingStudio
                    preset="natural-daylight"
                    showShadowPlane={false}
                    transparentBackground
                  />
                  <Suspense fallback={null}>
                    <TransparentJewelleryOverlay
                      glbPath={selectedPiece.glbPath}
                      secondaryGlbPath={selectedPiece.secondaryGlbPath}
                      metalId={metalId}
                      gemstoneId={gemstoneId}
                      scale={scale}
                    />
                  </Suspense>
                  <OrbitControls enableZoom={false} enablePan={false} />
                </Canvas>
              </WebGLErrorBoundary>
            </div>

            {cameraStatus === 'active' && (
              <div className="absolute top-4 right-4 z-10">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-400/40 bg-obsidian/85 px-4 py-2 text-xs text-red-200 backdrop-blur-md hover:bg-red-500/20"
                >
                  <CameraOff className="h-3.5 w-3.5" />
                  Stop Camera
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Controls & AR Boundary Disclosure */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-5">
            <h2 className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
              Select Piece &amp; Tone
            </h2>
            <div className="mt-3 space-y-2">
              {TRYON_PIECES.map((piece) => (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => handleSelectPiece(piece.id)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                    selectedPieceId === piece.id
                      ? 'border-champagne bg-champagne/15 text-ivory'
                      : 'border-white/10 bg-obsidian text-platinum-muted hover:border-champagne/40'
                  }`}
                >
                  {piece.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <select
                aria-label="Try-on metal"
                value={metalId}
                onChange={(e) => setMetalId(e.target.value as MetalId)}
                className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-xs text-ivory"
              >
                <option value="yellow-gold">Yellow Gold</option>
                <option value="rose-gold">Rose Gold</option>
                <option value="white-gold">White Gold</option>
                <option value="platinum">Platinum</option>
              </select>
              <select
                aria-label="Try-on gemstone"
                value={gemstoneId}
                onChange={(e) => setGemstoneId(e.target.value as GemstoneId)}
                className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-xs text-ivory"
              >
                <option value="diamond">Diamond</option>
                <option value="ruby">Ruby</option>
                <option value="emerald">Emerald</option>
                <option value="sapphire">Sapphire</option>
              </select>
            </div>
          </div>

          {/* Placement Calibration */}
          <div className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
              <Move className="h-3.5 w-3.5" />
              Alignment &amp; Scale
            </div>
            <label className="block text-[11px] text-platinum-muted">
              Horizontal Offset ({offsetX}%)
              <input
                type="range"
                min={-30}
                max={30}
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="mt-1 w-full accent-champagne"
              />
            </label>
            <label className="block text-[11px] text-platinum-muted">
              Vertical Offset ({offsetY}%)
              <input
                type="range"
                min={-35}
                max={35}
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="mt-1 w-full accent-champagne"
              />
            </label>
            <label className="flex items-center justify-between text-[11px] text-platinum-muted">
              <span className="inline-flex items-center gap-1">
                <ZoomIn className="h-3.5 w-3.5" /> Scale ({scale.toFixed(2)}x)
              </span>
              <input
                type="range"
                min={0.45}
                max={1.6}
                step={0.05}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-40 accent-champagne"
              />
            </label>
          </div>

          {/* Honest Capability & Integration Boundary Panel */}
          <div className="rounded-2xl border border-champagne/20 bg-obsidian-panel p-5 text-xs space-y-3">
            <div className="flex items-center gap-2 text-champagne">
              <Sparkles className="h-4 w-4" />
              <span className="font-semibold tracking-[0.16em] uppercase">
                AR Technical Boundary
              </span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-platinum-muted">
              <li className="flex items-center gap-2">
                {capabilities.hasGetUserMedia ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                )}
                Camera MediaDevices API: {capabilities.hasGetUserMedia ? 'Supported' : 'Unavailable'}
              </li>
              <li className="flex items-center gap-2">
                {capabilities.webXRImmersiveAR ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                )}
                WebXR Immersive-AR: {capabilities.webXRImmersiveAR ? 'Supported' : 'Not available on this device'}
              </li>
            </ul>
            <p className="text-[11px] leading-relaxed text-platinum-muted">
              This studio provides manual 3D GLB placement over your live camera feed. Automated finger/earlobe landmark lock-on requires integrating a client vision tracker (e.g., MediaPipe Hands/FaceMesh or a WebAR SDK) at the try-on tracking boundary.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
