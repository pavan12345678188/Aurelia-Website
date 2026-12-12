'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Info, Lock, ShoppingBag, Sparkles } from 'lucide-react';
import {
  DIAMOND_SHAPES,
  GEMSTONES,
  METALS,
  RING_SIZES,
  SETTINGS,
  type DiamondShapeId,
  type GemstoneId,
  type MetalId,
  type SettingId,
} from '@/lib/3d/asset-manifest';
import { formatINR } from '@/lib/format';
import { JewelleryViewerClient } from '@/components/three/JewelleryViewerClient';
import { useAureliaStore } from '@/store/useStore';

const BASE_DEMO_ESTIMATE_INR = 165000;

export function RingConfiguratorClient() {
  const configurator = useAureliaStore((s) => s.configurator);
  const updateConfigurator = useAureliaStore((s) => s.updateConfigurator);
  const lightingPreset = useAureliaStore((s) => s.lightingPreset);
  const setLightingPreset = useAureliaStore((s) => s.setLightingPreset);
  const addToCart = useAureliaStore((s) => s.addToCart);

  const [constraintNotice, setConstraintNotice] = useState<string | null>(null);
  const [addedBanner, setAddedBanner] = useState(false);

  const activeSetting = SETTINGS[configurator.setting];
  const activeShape = DIAMOND_SHAPES[configurator.shape];
  const activeMetal = METALS[configurator.metal];
  const activeGem = GEMSTONES[configurator.gemstone];

  const handleSettingChange = (nextSettingId: SettingId) => {
    const nextSetting = SETTINGS[nextSettingId];
    if (!nextSetting.supportedShapes.includes(configurator.shape)) {
      const fallbackShape = nextSetting.supportedShapes[0];
      setConstraintNotice(
        `${nextSetting.label} does not support ${DIAMOND_SHAPES[configurator.shape].label}. Switched center cut to ${DIAMOND_SHAPES[fallbackShape].label} for structural compatibility.`
      );
      updateConfigurator({ setting: nextSettingId, shape: fallbackShape });
    } else {
      setConstraintNotice(null);
      updateConfigurator({ setting: nextSettingId });
    }
  };

  const estimatedDemoINR =
    BASE_DEMO_ESTIMATE_INR +
    activeMetal.demoEstimateDeltaINR +
    activeGem.demoEstimateDeltaINR +
    activeShape.demoEstimateDeltaINR +
    activeSetting.demoEstimateDeltaINR;

  const handleAddConfiguredToCart = () => {
    addToCart({
      productId: `custom-${configurator.setting}-${configurator.shape}`,
      slug: 'configurator',
      name: `Bespoke ${activeSetting.label} Ring (${activeShape.label} ${activeGem.label})`,
      collectionName: 'Bespoke 3D Configurator',
      unitPriceINR: estimatedDemoINR,
      isDemoInventory: true,
      isCustomConfigured: true,
      configuration: {
        metal: configurator.metal,
        gemstone: configurator.gemstone,
        shape: configurator.shape,
        setting: configurator.setting,
        size: configurator.size,
      },
    });
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 3000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] tracking-[0.24em] text-champagne uppercase">
            Aurelia Bespoke Studio
          </p>
          <h1 className="mt-2 font-editorial text-4xl text-ivory sm:text-5xl">
            Bespoke 3D Ring Customiser
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-platinum-muted sm:text-sm">
            Customise precious metals, gemstones, stone cuts, setting geometry, and Indian ring sizes. Incompatible structural pairings are disabled automatically.
          </p>
        </div>

        <Link
          href="/try-on"
          className="inline-flex items-center gap-2 self-start border border-champagne/40 px-5 py-2.5 text-[11px] tracking-[0.18em] text-champagne uppercase transition hover:bg-champagne/10"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Preview in Try-On
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Live 3D GLB Viewport */}
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-24 space-y-4">
            <JewelleryViewerClient
              glbPath={activeSetting.glbPath}
              secondaryGlbPath={activeShape.glbPath}
              metalId={configurator.metal}
              gemstoneId={configurator.gemstone}
              lightingPreset={lightingPreset}
              onLightingChange={setLightingPreset}
              title={`${activeSetting.label} · ${activeShape.label} ${activeGem.label}`}
              heightClass="h-[420px] sm:h-[540px]"
              modelScale={1.25}
            />

            <div className="rounded-xl border border-champagne/15 bg-obsidian-elevated p-4 text-xs text-platinum-muted">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                <p className="leading-relaxed">
                  <strong className="text-ivory">Demonstration Disclosure:</strong> Pricing,
                  metal notes, and GLB geometries are interactive demonstration models and
                  reference estimates—not certified appraisals or GIA/IGI gemstone certificates.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Controls & Configuration Summary */}
        <div className="space-y-6 lg:col-span-5">
          {constraintNotice && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              {constraintNotice}
            </div>
          )}

          {/* 1. Setting */}
          <section className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
                1. Setting Architecture
              </h2>
              <span className="text-[11px] text-platinum-muted">{activeSetting.label}</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {(Object.keys(SETTINGS) as SettingId[]).map((id) => {
                const s = SETTINGS[id];
                const selected = configurator.setting === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSettingChange(id)}
                    className={`rounded-xl border px-3.5 py-3 text-left transition ${
                      selected
                        ? 'border-champagne bg-champagne/15 text-ivory'
                        : 'border-white/10 bg-obsidian text-platinum-muted hover:border-champagne/40 hover:text-ivory'
                    }`}
                  >
                    <p className="text-xs font-medium text-ivory">{s.label}</p>
                    <p className="mt-1 line-clamp-2 text-[10px] text-platinum-muted">
                      Supports {s.supportedShapes.length} cuts
                    </p>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] text-platinum-muted">{activeSetting.description}</p>
          </section>

          {/* 2. Metal */}
          <section className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
                2. Precious Metal
              </h2>
              <span className="text-[11px] text-platinum-muted">{activeMetal.label}</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {(Object.keys(METALS) as MetalId[]).map((id) => {
                const m = METALS[id];
                const selected = configurator.metal === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updateConfigurator({ metal: id })}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      selected
                        ? 'border-champagne bg-champagne/15 text-ivory'
                        : 'border-white/10 bg-obsidian text-platinum-muted hover:border-champagne/40 hover:text-ivory'
                    }`}
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border border-white/25"
                      style={{ background: m.swatchGradient }}
                    />
                    <span className="text-xs font-medium text-ivory">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Gemstone */}
          <section className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
                3. Center Gemstone
              </h2>
              <span className="text-[11px] text-platinum-muted">{activeGem.label}</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(Object.keys(GEMSTONES) as GemstoneId[]).map((id) => {
                const g = GEMSTONES[id];
                const selected = configurator.gemstone === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updateConfigurator({ gemstone: id })}
                    className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-3 transition ${
                      selected
                        ? 'border-champagne bg-champagne/15 text-ivory'
                        : 'border-white/10 bg-obsidian text-platinum-muted hover:border-champagne/40 hover:text-ivory'
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-full border border-white/30 shadow-inner"
                      style={{ backgroundColor: g.swatchColor }}
                    />
                    <span className="text-[11px] font-medium text-ivory">{g.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Diamond / Stone Shape (with real constraint enforcement) */}
          <section className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
                4. Gemstone Cut
              </h2>
              <span className="text-[11px] text-platinum-muted">{activeShape.label}</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {(Object.keys(DIAMOND_SHAPES) as DiamondShapeId[]).map((id) => {
                const shape = DIAMOND_SHAPES[id];
                const supported = activeSetting.supportedShapes.includes(id);
                const selected = configurator.shape === id;
                const reason = activeSetting.incompatibilityNotes[id];
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!supported}
                    title={reason || shape.description}
                    onClick={() => {
                      if (!supported) return;
                      setConstraintNotice(null);
                      updateConfigurator({ shape: id });
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                      !supported
                        ? 'cursor-not-allowed border-white/5 bg-obsidian/40 text-platinum-muted/40 line-through'
                        : selected
                        ? 'border-champagne bg-champagne/15 text-ivory'
                        : 'border-white/10 bg-obsidian text-platinum-muted hover:border-champagne/40 hover:text-ivory'
                    }`}
                  >
                    <span>{shape.label}</span>
                    {!supported && <Lock className="h-3 w-3 shrink-0 text-platinum-muted/60" />}
                  </button>
                );
              })}
            </div>
            {Object.keys(activeSetting.incompatibilityNotes).length > 0 && (
              <p className="mt-3 text-[11px] leading-relaxed text-platinum-muted">
                Disabled cuts are incompatible with the selected {activeSetting.label} GLB seat geometry.
              </p>
            )}
          </section>

          {/* 5. Ring Size */}
          <section className="border border-white/10 bg-obsidian-elevated p-5">
            <label
              htmlFor="ring-size-select"
              className="block text-xs font-semibold tracking-[0.2em] text-champagne uppercase"
            >
              5. Indian Ring Size
            </label>
            <select
              id="ring-size-select"
              value={configurator.size}
              onChange={(e) => updateConfigurator({ size: e.target.value })}
              className="mt-3 w-full border border-white/15 bg-obsidian px-4 py-3 text-xs text-ivory focus:border-champagne focus:outline-none"
            >
              {RING_SIZES.map((sz) => (
                <option key={sz.code} value={sz.code}>
                  {sz.label}
                </option>
              ))}
            </select>
          </section>

          {/* Summary & Save to Cart */}
          <section className="border border-champagne/30 bg-obsidian-panel p-6">
            <p className="text-[11px] tracking-[0.22em] text-champagne uppercase">
              Configuration Summary
            </p>
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-platinum-muted">Setting</dt>
                <dd className="text-ivory">{activeSetting.label}</dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-platinum-muted">Metal</dt>
                <dd className="text-ivory">{activeMetal.label}</dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-platinum-muted">Gemstone &amp; Cut</dt>
                <dd className="text-ivory">
                  {activeGem.label} · {activeShape.label}
                </dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-platinum-muted">Selected Size</dt>
                <dd className="text-ivory">{configurator.size}</dd>
              </div>
              <div className="flex justify-between pt-2">
                <dt className="text-platinum-muted">Demonstration Estimate</dt>
                <dd className="font-editorial text-2xl text-champagne-bright">
                  {formatINR(estimatedDemoINR)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleAddConfiguredToCart}
              className="mt-5 flex w-full items-center justify-center gap-2 bg-champagne px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition hover:bg-champagne-bright"
            >
              {addedBanner ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Selection
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Save Custom Ring to Selection
                </>
              )}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
