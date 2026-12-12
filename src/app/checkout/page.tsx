'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAureliaStore } from '@/store/useStore';
import { formatINR } from '@/lib/format';;

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useAureliaStore((s) => s.cart);
  const clearCart = useAureliaStore((s) => s.clearCart);
  const addLocalOrder = useAureliaStore((s) => s.addLocalOrder);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unconfiguredNotice, setUnconfiguredNotice] = useState(false);

  const subtotal = cart.reduce((sum, i) => sum + i.unitPriceINR * i.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setProcessing(true);
    setErrorMsg(null);
    setUnconfiguredNotice(false);

    const orderNumber = `AUR-${Date.now().toString().slice(-6)}`;

    try {
      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountINR: subtotal,
          customerName,
          customerEmail,
          receipt: orderNumber,
          items: cart.map((c) => ({
            name: c.name,
            quantity: c.quantity,
            unitPriceINR: c.unitPriceINR,
          })),
        }),
      });

      const data = await res.json();

      if (res.status === 503 && data.configured === false) {
        setUnconfiguredNotice(true);
        setProcessing(false);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Could not initiate payment order.');
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Razorpay checkout script did not load.');
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'AURELIA Luxury Jewellery',
        description: `Order ${orderNumber}`,
        order_id: data.orderId,
        prefill: { name: customerName, email: customerEmail, contact: phone },
        theme: { color: '#C9A96E' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...response, orderNumber }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.verified) {
            setErrorMsg(verifyData.error || 'Server-side signature verification failed.');
            setProcessing(false);
            return;
          }

          addLocalOrder({
            id: crypto.randomUUID(),
            orderNumber,
            createdAt: new Date().toISOString(),
            customerName,
            customerEmail,
            shippingCity: city,
            totalINR: subtotal,
            paymentProvider: 'razorpay',
            paymentStatus: 'paid',
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            items: cart,
          });
          clearCart();
          router.push(`/orders?confirmed=${orderNumber}`);
        },
      });

      rzp.open();
      setProcessing(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Checkout error.');
      setProcessing(false);
    }
  };

  const handleSaveUnpaidDemoReference = () => {
    const orderNumber = `AUR-DEMO-${Date.now().toString().slice(-5)}`;
    addLocalOrder({
      id: crypto.randomUUID(),
      orderNumber,
      createdAt: new Date().toISOString(),
      customerName: customerName || 'Demonstration Client',
      customerEmail: customerEmail || 'demo@example.com',
      shippingCity: city,
      totalINR: subtotal,
      paymentProvider: 'razorpay',
      paymentStatus: 'unconfigured_demo',
      items: cart,
    });
    clearCart();
    router.push(`/orders?confirmed=${orderNumber}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="border-b border-champagne/15 pb-6">
          <p className="text-xs tracking-[0.24em] text-champagne uppercase">
            Razorpay India · Server-Verified Checkout
          </p>
          <h1 className="mt-2 font-editorial text-4xl text-ivory sm:text-5xl">Checkout</h1>
        </div>

        {cart.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-champagne/20 bg-obsidian-elevated p-12 text-center">
            <p className="font-editorial text-2xl text-ivory">Your bag is currently empty</p>
            <Link
              href="/collections"
              className="mt-6 inline-block rounded-full bg-champagne px-6 py-3 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase"
            >
              Return to Collections
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <form onSubmit={handleCheckout} className="space-y-5 lg:col-span-7">
              <div className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-6 space-y-4">
                <h2 className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
                  Client &amp; Delivery Details (India)
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="chk-name" className="block text-[11px] text-platinum-muted">
                      Full Name
                    </label>
                    <input
                      id="chk-name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-email" className="block text-[11px] text-platinum-muted">
                      Email
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="chk-phone" className="block text-[11px] text-platinum-muted">
                      Mobile (+91)
                    </label>
                    <input
                      id="chk-phone"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-pin" className="block text-[11px] text-platinum-muted">
                      PIN Code
                    </label>
                    <input
                      id="chk-pin"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="chk-addr" className="block text-[11px] text-platinum-muted">
                    Street Address
                  </label>
                  <input
                    id="chk-addr"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="chk-city" className="block text-[11px] text-platinum-muted">
                      City
                    </label>
                    <input
                      id="chk-city"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-state" className="block text-[11px] text-platinum-muted">
                      State
                    </label>
                    <input
                      id="chk-state"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-red-400/35 bg-red-500/10 p-4 text-xs text-red-200">
                  {errorMsg}
                </div>
              )}

              {unconfiguredNotice && (
                <div className="space-y-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-5 text-xs text-amber-100">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div>
                      <p className="font-semibold text-ivory">
                        Razorpay Server Credentials Not Configured
                      </p>
                      <p className="mt-1 leading-relaxed text-amber-200/90">
                        <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> are not set on the server, so Aurelia will not fabricate a successful payment. You can still save an unpaid demonstration reference record to inspect the Order History workflow.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveUnpaidDemoReference}
                    className="rounded-full border border-champagne bg-obsidian px-5 py-2 text-[11px] font-medium tracking-[0.16em] text-champagne uppercase hover:bg-champagne hover:text-obsidian"
                  >
                    Save Unpaid Demonstration Reference Order
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={processing}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-champagne px-6 py-4 text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition hover:bg-champagne-bright disabled:opacity-50"
              >
                <Lock className="h-4 w-4" />
                {processing
                  ? 'Initiating Razorpay Server Order...'
                  : `Pay ${formatINR(subtotal)} via Razorpay`}
              </button>
            </form>

            {/* Summary */}
            <aside className="lg:col-span-5">
              <div className="rounded-2xl border border-champagne/25 bg-obsidian-elevated p-6 space-y-4">
                <h2 className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
                  Order Summary
                </h2>
                <div className="space-y-3 border-b border-white/10 pb-4">
                  {cart.map((item) => (
                    <div key={item.cartKey} className="flex justify-between gap-4 text-xs">
                      <div>
                        <p className="text-ivory">{item.name}</p>
                        <p className="text-[11px] text-platinum-muted">
                          Qty {item.quantity} · {item.configuration.metal} · {item.configuration.size}
                        </p>
                      </div>
                      <p className="text-champagne-bright">
                        {formatINR(item.unitPriceINR * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-platinum-muted">Total Demonstration Estimate</span>
                  <span className="font-editorial text-3xl text-ivory">{formatINR(subtotal)}</span>
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-obsidian p-3 text-[11px] text-platinum-muted">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                  <span>
                    HMAC-SHA256 signature verification runs strictly inside <code>/api/razorpay/verify</code>.
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
  );
}
