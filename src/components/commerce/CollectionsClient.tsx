'use client';


import Image from 'next/image';
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Heart, Search, SlidersHorizontal } from 'lucide-react';
import {
  COLLECTIONS,
  DEMONSTRATION_PRODUCTS,
  type CollectionSlug,
} from '@/data/catalogue';

import { formatINR } from '@/lib/format';
import { METALS, type MetalId } from '@/lib/3d/asset-manifest';
import { useAureliaStore } from '@/store/useStore';

export function CollectionsClient() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [metalFilter, setMetalFilter] = useState<MetalId | 'all'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const wishlist = useAureliaStore((s) => s.wishlist);
  const toggleWishlist = useAureliaStore((s) => s.toggleWishlist);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = DEMONSTRATION_PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && p.collection !== selectedCategory) return false;
      if (metalFilter !== 'all' && !p.availableMetals.includes(metalFilter)) return false;
      if (q) {
        const hay = `${p.name} ${p.collectionName} ${p.shortDescription} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceINR - b.priceINR);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.priceINR - a.priceINR);
    return list;
  }, [selectedCategory, searchQuery, metalFilter, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-white/10 pb-8">
        <p className="text-[11px] tracking-[0.24em] text-champagne uppercase">
          Aurelia Atelier · Demonstration Catalogue
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-ivory sm:text-5xl">
          Fine Jewellery Collections
        </h1>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-platinum-muted sm:text-sm">
          Explore our eight Indian heritage and contemporary collections. Every piece opens in an interactive 3D studio with transparent demonstration details.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-3 border-b border-white/10 pb-4">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`border-b pb-1 text-xs tracking-wide transition ${
            selectedCategory === 'all'
              ? 'border-champagne text-champagne-bright font-medium'
              : 'border-transparent text-platinum-muted hover:text-ivory'
          }`}
        >
          All Collections
        </button>
        {COLLECTIONS.map((col) => (
          <button
            key={col.slug}
            type="button"
            onClick={() => setSelectedCategory(col.slug as CollectionSlug)}
            className={`border-b pb-1 text-xs tracking-wide transition ${
              selectedCategory === col.slug
                ? 'border-champagne text-champagne-bright font-medium'
                : 'border-transparent text-platinum-muted hover:text-ivory'
            }`}
          >
            {col.name}
          </button>
        ))}
      </div>

      {/* Search & Attribute Filter Bar */}
      <div className="mt-6 grid gap-3 rounded-2xl border border-champagne/15 bg-obsidian-elevated p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-platinum-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by piece name, SKU, or style..."
            aria-label="Search jewellery catalogue"
            className="w-full rounded-xl border border-white/10 bg-obsidian py-2.5 pr-4 pl-10 text-xs text-ivory placeholder:text-platinum-muted focus:border-champagne focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 sm:col-span-3">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-champagne" />
          <select
            aria-label="Filter by precious metal"
            value={metalFilter}
            onChange={(e) => setMetalFilter(e.target.value as MetalId | 'all')}
            className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
          >
            <option value="all">All Metals</option>
            {(Object.keys(METALS) as MetalId[]).map((m) => (
              <option key={m} value={m}>
                {METALS[m].label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
          >
            <option value="featured">Sort: Curated Order</option>
            <option value="price-asc">Estimate: Low to High</option>
            <option value="price-desc">Estimate: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-white/10 bg-obsidian-elevated p-12 text-center">
          <p className="font-editorial text-2xl text-ivory">No matching creations found</p>
          <p className="mt-2 text-xs text-platinum-muted">
            Adjust your collection filter or search term to explore the demonstration catalogue.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const wished = wishlist.includes(product.id);
            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-champagne/20 bg-obsidian-elevated transition hover:border-champagne/55"
              >
               <div
  className="relative h-72 overflow-hidden"
  style={{ background: product.galleryGradients[0] }}
>
  <Image
    src={Array.isArray(product.image) ? product.image[0] : product.image}
    alt={product.name}
    fill
    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
    className="object-cover transition-transform duration-700 group-hover:scale-105"
  />

  <div className="absolute inset-0 flex items-start justify-between p-4">
    <span className="rounded-full border border-champagne/30 bg-obsidian/75 px-3 py-1 text-[10px] tracking-[0.18em] text-champagne uppercase backdrop-blur-md">
      {product.collectionName}
    </span>

    <button
      type="button"
      onClick={() => toggleWishlist(product.id)}
      aria-label={
        wished
          ? `Remove ${product.name} from wishlist`
          : `Save ${product.name} to wishlist`
      }
      className={`rounded-full border p-2 backdrop-blur-md transition ${
        wished
          ? 'border-champagne bg-champagne text-obsidian'
          : 'border-white/20 bg-obsidian/70 text-ivory hover:border-champagne'
      }`}
    >
      <Heart className={`h-4 w-4 ${wished ? 'fill-current' : ''}`} />
    </button>
  </div>
</div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between text-[10px] tracking-[0.16em] text-platinum-muted uppercase">
                      <span>{product.sku}</span>
                      <span>
                        {product.stockStatus === 'in_stock'
                          ? 'In Stock (Demo)'
                          : product.stockStatus === 'limited_edition'
                          ? 'Limited Edition (Demo)'
                          : 'Made to Order (Demo)'}
                      </span>
                    </div>
                    <Link href={`/products/${product.slug}`}>
                      <h2 className="mt-2 font-editorial text-2xl text-ivory transition group-hover:text-champagne-bright">
                        {product.name}
                      </h2>
                    </Link>
                    <p className="mt-2 text-xs leading-relaxed text-platinum-muted">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                    <div>
                      <p className="text-[10px] tracking-[0.16em] text-platinum-muted uppercase">
                        Demo Estimate
                      </p>
                      <p className="text-sm font-medium text-champagne-bright">
                        {formatINR(product.priceINR)}
                      </p>
                    </div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-champagne/35 px-4 py-2 text-[11px] tracking-[0.16em] text-ivory uppercase transition hover:bg-champagne hover:text-obsidian"
                    >
                      3D View
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
