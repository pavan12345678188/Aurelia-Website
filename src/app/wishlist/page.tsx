'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, Trash2 } from 'lucide-react';
import { DEMONSTRATION_PRODUCTS } from '@/data/catalogue';
import { formatINR } from '@/lib/format';
import { useAureliaStore } from '@/store/useStore';

export default function WishlistPage() {
  const wishlist = useAureliaStore((s) => s.wishlist);
  const toggleWishlist = useAureliaStore((s) => s.toggleWishlist);
  const savedProducts = DEMONSTRATION_PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-champagne/15 pb-6">
        <p className="text-xs tracking-[0.24em] text-champagne uppercase">Private Curation</p>
        <h1 className="mt-2 font-editorial text-4xl text-ivory sm:text-5xl">Your Wishlist</h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-champagne/20 bg-obsidian-elevated p-12 text-center">
          <Heart className="mx-auto h-8 w-8 text-champagne" />
          <p className="mt-4 font-editorial text-2xl text-ivory">No saved pieces yet</p>
          <p className="mt-2 text-xs text-platinum-muted">
            Tap the heart icon on any collection piece to curate your private shortlist.
          </p>
          <Link
            href="/collections"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-champagne px-6 py-3 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase"
          >
            Explore Collections
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-champagne/20 bg-obsidian-elevated p-6"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-[10px] tracking-[0.2em] text-champagne uppercase">
                    {p.collectionName}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(p.id)}
                    aria-label={`Remove ${p.name} from wishlist`}
                    className="text-platinum-muted hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h2 className="mt-2 font-editorial text-2xl text-ivory">{p.name}</h2>
                <p className="mt-2 text-xs text-platinum-muted">{p.shortDescription}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-sm font-medium text-champagne-bright">
                  {formatINR(p.priceINR)}
                </span>
                <Link
                  href={`/products/${p.slug}`}
                  className="text-xs tracking-[0.16em] text-ivory uppercase hover:text-champagne"
                >
                  3D VIEW →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
