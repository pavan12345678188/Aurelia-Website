'use client';

import React from 'react';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useAureliaStore } from '@/store/useStore';
import { formatINR } from '@/lib/format';
import { DIAMOND_SHAPES, GEMSTONES, METALS, SETTINGS } from '@/lib/3d/asset-manifest';

export function CartDrawer() {
  const isOpen = useAureliaStore((s) => s.isCartOpen);
  const setCartOpen = useAureliaStore((s) => s.setCartOpen);
  const cart = useAureliaStore((s) => s.cart);
  const updateCartQuantity = useAureliaStore((s) => s.updateCartQuantity);
  const removeFromCart = useAureliaStore((s) => s.removeFromCart);

  if (!isOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.unitPriceINR * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setCartOpen(false)}
      />

      <aside
        aria-label="Shopping bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-champagne/20 bg-obsidian text-ivory shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4.5 w-4.5 text-champagne" />
            <h2 className="font-editorial text-2xl tracking-wide">Your Selection</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
            className="p-1.5 text-platinum transition hover:text-ivory"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <p className="font-editorial text-2xl text-ivory">Your jewellery box is empty</p>
              <p className="mt-2 max-w-xs text-xs text-platinum-muted">
                Explore our collections or design a bespoke ring in the 3D Studio.
              </p>
              <div className="mt-6 flex gap-3">
                <Link
                  href="/collections"
                  onClick={() => setCartOpen(false)}
                  className="border border-champagne/40 px-4 py-2 text-xs tracking-[0.16em] text-champagne uppercase hover:bg-champagne/10"
                >
                  Collections
                </Link>
                <Link
                  href="/configurator"
                  onClick={() => setCartOpen(false)}
                  className="bg-champagne px-4 py-2 text-xs font-medium tracking-[0.16em] text-obsidian uppercase"
                >
                  Customise
                </Link>
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.cartKey}
                className="border-b border-white/10 pb-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-champagne uppercase">
                      {item.collectionName}
                    </p>
                    <Link
                      href={item.isCustomConfigured ? '/configurator' : `/products/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="font-editorial text-lg text-ivory hover:text-champagne-bright"
                    >
                      {item.name}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.cartKey)}
                    aria-label={`Remove ${item.name}`}
                    className="text-platinum-muted transition hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-platinum-muted">
                  <span>{METALS[item.configuration.metal]?.label ?? item.configuration.metal}</span>
                  <span>·</span>
                  <span>{GEMSTONES[item.configuration.gemstone]?.label ?? item.configuration.gemstone}</span>
                  {item.configuration.shape && (
                    <>
                      <span>·</span>
                      <span>{DIAMOND_SHAPES[item.configuration.shape]?.label}</span>
                    </>
                  )}
                  {item.configuration.setting && (
                    <>
                      <span>·</span>
                      <span>{SETTINGS[item.configuration.setting]?.label}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>Size {item.configuration.size}</span>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center border border-white/15 px-2 py-0.5">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.cartKey, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-1 text-platinum hover:text-champagne"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-3 text-xs">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-1 text-platinum hover:text-champagne"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <p className="text-sm font-medium text-champagne-bright">
                    {formatINR(item.unitPriceINR * item.quantity)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-white/10 bg-obsidian-elevated px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-platinum-muted">Estimated Total</span>
              <span className="font-editorial text-2xl text-ivory">{formatINR(subtotal)}</span>
            </div>
            <p className="mt-1 text-[11px] text-platinum-muted">
              Secured with server-verified Razorpay checkout.
            </p>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="mt-4 flex w-full items-center justify-center bg-champagne px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition hover:bg-champagne-bright"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
