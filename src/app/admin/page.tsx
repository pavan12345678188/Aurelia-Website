'use client';

import React, { useState } from 'react';
import {
  Box,
  Layers,
  Lock,
  Mail,
  Package,
  ShieldCheck,
  ShoppingCart,
  Users,
} from 'lucide-react';
import type { CollectionMeta, ProductRecord } from '@/data/catalogue';
import { formatINR } from '@/lib/format';
import { HERO_NECKLACE_ASSET, SETTINGS } from '@/lib/3d/asset-manifest';

interface AdminPayload {
  source: string;
  actor: string;
  collections: CollectionMeta[];
  products: ProductRecord[];
  orders: Array<Record<string, unknown>>;
  customers: Array<Record<string, unknown>>;
  enquiries: Array<Record<string, unknown>>;
}

type AdminTab =
  | 'products'
  | 'collections'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'models'
  | 'enquiries';

export default function AdminDashboardPage() {
  const [adminKey, setAdminKey] = useState('');
  const [data, setData] = useState<AdminPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('products');

  const authenticateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: adminKey ? { 'x-aurelia-admin-key': adminKey } : {},
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Access denied. Administrator role required.');
        setData(null);
        return;
      }
      setData(json);
    } catch {
      setError('Unable to reach /api/admin/overview.');
    } finally {
      setLoading(false);
    }
  };

  if (!data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-champagne/25 bg-obsidian-elevated p-8">
          <div className="flex items-center gap-2 text-xs tracking-[0.22em] text-champagne uppercase">
            <Lock className="h-4 w-4" />
            Protected Administration Interface
          </div>
          <h1 className="mt-2 font-editorial text-4xl text-ivory">Atelier Admin Portal</h1>
          <p className="mt-2 text-xs leading-relaxed text-platinum-muted">
            Access requires either an authenticated Supabase user with <code>profiles.role = &apos;admin&apos;</code> or the server-side <code>AURELIA_ADMIN_ACCESS_KEY</code>.
          </p>

          <form onSubmit={authenticateAdmin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-key-input" className="block text-[11px] text-platinum-muted">
                Admin Access Key (optional if signed into Supabase admin session)
              </label>
              <input
                id="admin-key-input"
                type="password"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Enter AURELIA_ADMIN_ACCESS_KEY..."
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-champagne px-6 py-3 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase transition hover:bg-champagne-bright disabled:opacity-50"
            >
              {loading ? 'Verifying Privileges...' : 'Verify & Open Admin Console'}
            </button>
          </form>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/35 bg-red-500/10 p-3.5 text-xs text-red-200">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'products', label: 'Products & Pricing', icon: Package },
    { id: 'collections', label: 'Collections', icon: Layers },
    { id: 'inventory', label: 'Inventory', icon: Box },
    { id: 'orders', label: 'Orders & Payments', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'models', label: '3D GLB Models', icon: Box },
    { id: 'enquiries', label: 'Enquiries', icon: Mail },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-champagne/15 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-[0.22em] text-champagne uppercase">
            <ShieldCheck className="h-4 w-4" />
            Verified Admin Session · {data.actor}
          </div>
          <h1 className="mt-2 font-editorial text-4xl text-ivory">
            Aurelia Administration Console
          </h1>
        </div>
        <span className="rounded-full border border-champagne/30 bg-obsidian-elevated px-4 py-1.5 text-xs text-platinum">
          Source: {data.source}
        </span>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs transition ${
                activeTab === tab.id
                  ? 'border-champagne bg-champagne text-obsidian font-semibold'
                  : 'border-white/15 bg-obsidian-elevated text-platinum-muted hover:border-champagne/40'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-champagne/20 bg-obsidian-elevated p-6">
        {activeTab === 'products' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-[11px] text-champagne uppercase">
                <tr>
                  <th className="py-3 pr-4">SKU</th>
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Collection</th>
                  <th className="py-3 pr-4">Demo Estimate</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-platinum">
                {data.products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-mono text-[11px]">{p.sku}</td>
                    <td className="py-3 pr-4 text-ivory">{p.name}</td>
                    <td className="py-3 pr-4">{p.collectionName}</td>
                    <td className="py-3 pr-4 text-champagne-bright">{formatINR(p.priceINR)}</td>
                    <td className="py-3 uppercase">{p.stockStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'collections' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.collections.map((c) => (
              <div key={c.slug} className="rounded-xl border border-white/10 bg-obsidian p-4">
                <p className="text-xs font-semibold text-champagne">{c.name}</p>
                <p className="mt-1 text-[11px] text-platinum-muted">{c.description}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-3 text-xs">
            {data.products.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-obsidian p-4"
              >
                <div>
                  <p className="text-ivory">{p.name}</p>
                  <p className="text-[11px] text-platinum-muted">
                    {p.sku} · Demo Inventory Flag: {String(p.isDemoInventory)}
                  </p>
                </div>
                <span className="rounded-full border border-champagne/30 px-3 py-1 text-champagne">
                  {p.stockCount} Units ({p.stockStatus})
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'models' && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-white/10 bg-obsidian p-4">
              <p className="text-ivory">{HERO_NECKLACE_ASSET.name}</p>
              <p className="mt-1 font-mono text-[11px] text-champagne">
                {HERO_NECKLACE_ASSET.glbPath}
              </p>
              <p className="mt-1 text-[11px] text-platinum-muted">
                {HERO_NECKLACE_ASSET.provenance}
              </p>
            </div>
            {Object.values(SETTINGS).map((s) => (
              <div key={s.id} className="rounded-xl border border-white/10 bg-obsidian p-4">
                <p className="text-ivory">Setting Model: {s.label}</p>
                <p className="mt-1 font-mono text-[11px] text-champagne">{s.glbPath}</p>
                <p className="mt-1 text-[11px] text-platinum-muted">
                  Supported cuts: {s.supportedShapes.join(', ')}
                </p>
              </div>
            ))}
          </div>
        )}

        {(activeTab === 'orders' || activeTab === 'customers' || activeTab === 'enquiries') && (
          <div className="text-xs text-platinum-muted">
            {activeTab === 'orders' && data.orders.length === 0 && (
              <p>No Supabase database orders yet. Live verified orders appear here once Supabase and Razorpay are connected.</p>
            )}
            {activeTab === 'customers' && data.customers.length === 0 && (
              <p>No Supabase registered customer profiles returned yet.</p>
            )}
            {activeTab === 'enquiries' && data.enquiries.length === 0 && (
              <p>No Supabase enquiries stored yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
