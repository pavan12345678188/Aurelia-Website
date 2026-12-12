'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronRight, Heart, Info, ShoppingBag, Sliders } from 'lucide-react';
import { type ProductRecord } from '@/data/catalogue';
import { formatINR } from '@/lib/format';
import { GEMSTONES, METALS, type GemstoneId, type MetalId } from '@/lib/3d/asset-manifest';
import { JewelleryViewerClient } from '@/components/three/JewelleryViewerClient';
import { useAureliaStore } from '@/store/useStore';

export function ProductDetailClient({ product }: { product: ProductRecord }) {
  const [selectedMetal, setSelectedMetal] = useState<MetalId>(product.defaultMetal);
  const [selectedGem, setSelectedGem] = useState<GemstoneId>(product.defaultGemstone);
  const [selectedSize, setSelectedSize] = useState<string>(product.availableSizes[0]);
  const [added, setAdded] = useState(false);

  const lightingPreset = useAureliaStore((s) => s.lightingPreset);
  const setLightingPreset = useAureliaStore((s) => s.setLightingPreset);
  const wishlist = useAureliaStore((s) => s.wishlist);
  const toggleWishlist = useAureliaStore((s) => s.toggleWishlist);
  const addToCart = useAureliaStore((s) => s.addToCart);
  const updateConfigurator = useAureliaStore((s) => s.updateConfigurator);

  const wished = wishlist.includes(product.id);

  const computedEstimateINR =
    product.priceINR +
    (METALS[selectedMetal].demoEstimateDeltaINR -
      METALS[product.defaultMetal].demoEstimateDeltaINR) +
    (GEMSTONES[selectedGem].demoEstimateDeltaINR -
      GEMSTONES[product.defaultGemstone].demoEstimateDeltaINR);

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      collectionName: product.collectionName,
      unitPriceINR: computedEstimateINR,
      isDemoInventory: product.isDemoInventory,
      isCustomConfigured: false,
      configuration: {
        metal: selectedMetal,
        gemstone: selectedGem,
        shape: product.defaultShape,
        setting: product.defaultSetting,
        size: selectedSize,
      },
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleCustomizeInStudio = () => {
    if (product.defaultShape && product.defaultSetting) {
      updateConfigurator({
        metal: selectedMetal,
        gemstone: selectedGem,
        shape: product.defaultShape,
        setting: product.defaultSetting,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-platinum-muted">
        <Link href="/collections" className="hover:text-champagne">
          Collections
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/collections?category=${product.collection}`}
          className="hover:text-champagne"
        >
          {product.collectionName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-ivory">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Interactive 3D Viewer & Studio Swatch Views */}
        <div className="space-y-4 lg:col-span-7">
          <JewelleryViewerClient
            glbPath={product.glbPath}
            secondaryGlbPath={product.secondaryShapeGlbPath}
            metalId={selectedMetal}
            gemstoneId={selectedGem}
            lightingPreset={lightingPreset}
            onLightingChange={setLightingPreset}
            title={`${product.name} · 3D Studio`}
            heightClass="h-[420px] sm:h-[520px]"
          />

          <div className="grid grid-cols-2 gap-4">
            {product.galleryGradients.map((bg, i) => (
              <div
                key={i}
                className="flex h-28 items-end rounded-xl border border-champagne/15 p-4"
                style={{ background: bg }}
              >
                <span className="text-[11px] tracking-[0.16em] text-ivory/80 uppercase">
                  Studio Tone Study 0{i + 1}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Product Details, Options, Cart, Specs */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.22em] text-champagne uppercase">
                {product.collectionName}
              </span>
              <span className="rounded-full border border-champagne/30 bg-obsidian-elevated px-3 py-1 text-[10px] tracking-[0.16em] text-platinum uppercase">
                {product.stockStatus === 'in_stock'
                  ? `In Stock · ${product.stockCount} Demo Units`
                  : product.stockStatus === 'limited_edition'
                  ? 'Limited Demo Edition'
                  : 'Made to Order (Demo)'}
              </span>
            </div>

            <h1 className="mt-2 font-editorial text-4xl text-ivory">{product.name}</h1>
            <p className="mt-1 text-[11px] tracking-[0.16em] text-platinum-muted uppercase">
              SKU: {product.sku} · Demonstration Inventory
            </p>

            <div className="mt-4 flex items-baseline gap-3">
              <p className="font-editorial text-3xl text-champagne-bright">
                {formatINR(computedEstimateINR)}
              </p>
              <span className="text-[11px] text-platinum-muted">
                Demonstration reference estimate
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-platinum">
              {product.description}
            </p>
          </div>

          {/* Available Metals */}
          <div className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-champagne uppercase">
                Metal Tone — {METALS[selectedMetal].label}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.availableMetals.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMetal(m)}
                    className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition ${
                      selectedMetal === m
                        ? 'border-champagne bg-champagne/15 text-ivory'
                        : 'border-white/15 bg-obsidian text-platinum-muted hover:border-champagne/40'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/25"
                      style={{ background: METALS[m].swatchGradient }}
                    />
                    {METALS[m].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Available Gemstones */}
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-champagne uppercase">
                Gemstone — {GEMSTONES[selectedGem].label}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.availableGemstones.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGem(g)}
                    className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition ${
                      selectedGem === g
                        ? 'border-champagne bg-champagne/15 text-ivory'
                        : 'border-white/15 bg-obsidian text-platinum-muted hover:border-champagne/40'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/25"
                      style={{ backgroundColor: GEMSTONES[g].swatchColor }}
                    />
                    {GEMSTONES[g].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div>
              <label
                htmlFor="product-size"
                className="block text-xs font-semibold tracking-[0.18em] text-champagne uppercase"
              >
                Available Size
              </label>
              <select
                id="product-size"
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
              >
                {product.availableSizes.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 bg-champagne px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition hover:bg-champagne-bright"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Selection
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Add to Selection
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`inline-flex items-center justify-center gap-2 border px-5 py-3.5 text-xs tracking-[0.16em] uppercase transition ${
                wished
                  ? 'border-champagne bg-champagne/15 text-champagne-bright'
                  : 'border-white/20 text-ivory hover:border-champagne'
              }`}
            >
              <Heart className={`h-4 w-4 ${wished ? 'fill-current' : ''}`} />
              {wished ? 'Saved' : 'Wishlist'}
            </button>
          </div>

          {product.isConfigurableRing && (
            <Link
              href="/configurator"
              onClick={handleCustomizeInStudio}
              className="flex w-full items-center justify-center gap-2 border border-champagne/40 bg-obsidian-elevated px-6 py-3 text-xs tracking-[0.18em] text-champagne-bright uppercase transition hover:bg-champagne/10"
            >
              <Sliders className="h-4 w-4" />
              Customise Cut &amp; Setting in 3D Studio
            </Link>
          )}

          {/* Specifications */}
          <div className="rounded-2xl border border-white/10 bg-obsidian-elevated p-5">
            <h2 className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
              Specifications
            </h2>
            <dl className="mt-3 space-y-2.5 text-xs">
              {product.specifications.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-start justify-between gap-4 border-b border-white/10 pb-2 last:border-0 last:pb-0"
                >
                  <dt className="text-platinum-muted">{spec.label}</dt>
                  <dd className="text-right text-ivory">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-obsidian-panel p-4 text-[11px] text-platinum-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
            <p>
              Essential product information is always rendered in semantic HTML outside the 3D canvas for full accessibility and SEO indexing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
