'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Package,
  Trash2,
  X,
} from 'lucide-react';

import { useAureliaStore } from '@/store/useStore';
import { formatINR } from '@/lib/format';

function OrdersContent() {
  const params = useSearchParams();
  const confirmed = params.get('confirmed');

  const localOrders = useAureliaStore((state) => state.localOrders);
  const removeLocalOrder = useAureliaStore(
    (state) => state.removeLocalOrder
  );

  const [orderToDelete, setOrderToDelete] = useState<{
    id: string;
    number: string;
  } | null>(null);

  // Close modal with Escape key
  useEffect(() => {
    if (!orderToDelete) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOrderToDelete(null);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [orderToDelete]);

  // Delete selected order
  const handleDeleteOrder = () => {
    if (!orderToDelete) return;

    removeLocalOrder(orderToDelete.id);
    setOrderToDelete(null);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">

      {/* PAGE HEADER */}
      <div className="border-b border-champagne/15 pb-6">
        <p className="text-xs tracking-[0.24em] text-champagne uppercase">
          Customer Ledger
        </p>

        <h1 className="mt-2 font-editorial text-4xl text-ivory sm:text-5xl">
          Order History
        </h1>

        <p className="mt-2 text-xs text-platinum-muted">
          Manage and review your recorded jewellery orders.
        </p>
      </div>

      {/* ORDER CONFIRMATION */}
      {confirmed && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 text-xs text-emerald-100">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />

          <div>
            <p className="font-semibold text-ivory">
              Order Reference Recorded: {confirmed}
            </p>

            <p className="mt-1 text-emerald-200/80">
              Your order reference has been recorded. Review its details below.
            </p>
          </div>
        </div>
      )}

      {/* EMPTY STATE */}
      {localOrders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-champagne/20 bg-obsidian-elevated p-12 text-center">
          <Package className="mx-auto h-8 w-8 text-champagne" />

          <p className="mt-4 font-editorial text-2xl text-ivory">
            No orders recorded yet
          </p>

          <p className="mt-2 text-xs text-platinum-muted">
            Your recorded demonstration orders will appear here.
          </p>

          <Link
            href="/collections"
            className="mt-6 inline-block rounded-full bg-champagne px-6 py-3 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase transition hover:bg-champagne-bright"
          >
            Browse Jewellery
          </Link>
        </div>
      ) : (

        /* ORDERS LIST */
        <div className="mt-8 space-y-5">
          {localOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-6 transition hover:border-champagne/40"
            >

              {/* ORDER HEADER */}
              <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] text-champagne uppercase">
                    {order.orderNumber}
                  </p>

                  <p className="mt-1 text-xs text-platinum-muted">
                    {new Date(order.createdAt).toLocaleString()} ·{' '}
                    {order.shippingCity}
                  </p>
                </div>

                {/* STATUS, TOTAL AND DELETE */}
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] uppercase ${
                      order.paymentStatus === 'paid'
                        ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                        : 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                    }`}
                  >
                    <Clock className="h-3 w-3" />

                    {order.paymentStatus === 'paid'
                      ? 'Razorpay Verified Paid'
                      : 'Unpaid Demo Reference'}
                  </span>

                  <span className="font-editorial text-2xl text-ivory">
                    {formatINR(order.totalINR)}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setOrderToDelete({
                        id: order.id,
                        number: order.orderNumber,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 px-3 py-1.5 text-[11px] text-red-300 transition hover:border-red-400 hover:bg-red-500/10 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                    aria-label={`Delete order ${order.orderNumber}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              {/* ORDER ITEMS */}
              <div className="mt-4 space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.cartKey}
                    className="flex flex-col justify-between gap-2 text-xs sm:flex-row sm:items-center"
                  >
                    <div className="text-platinum">
                      <p className="font-medium text-ivory">
                        {item.name} × {item.quantity}
                      </p>

                      <p className="mt-1 text-[11px] text-platinum-muted">
                        {item.configuration.metal} ·{' '}
                        {item.configuration.gemstone} · Size{' '}
                        {item.configuration.size}
                      </p>
                    </div>

                    <span className="text-champagne-bright">
                      {formatINR(item.unitPriceINR * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION MODAL */}
      {orderToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setOrderToDelete(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-order-title"
            aria-describedby="delete-order-description"
            className="relative w-full max-w-md border border-champagne/25 bg-obsidian-elevated p-7 shadow-2xl sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => setOrderToDelete(null)}
              className="absolute right-4 top-4 rounded-full p-2 text-platinum-muted transition hover:bg-white/5 hover:text-ivory"
              aria-label="Close confirmation dialog"
            >
              <X className="h-4 w-4" />
            </button>

            {/* DELETE ICON */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-red-400/30 bg-red-500/10">
              <Trash2 className="h-6 w-6 text-red-300" />
            </div>

            {/* MODAL CONTENT */}
            <div className="mt-5 text-center">
              <p className="text-[10px] tracking-[0.25em] text-champagne uppercase">
                Aurelia · Customer Ledger
              </p>

              <h2
                id="delete-order-title"
                className="mt-3 font-editorial text-3xl text-ivory"
              >
                Remove Order?
              </h2>

              <p
                id="delete-order-description"
                className="mt-3 text-xs leading-6 text-platinum-muted"
              >
                Are you sure you want to remove this order from your order
                history? This action cannot be undone.
              </p>

              {/* ORDER REFERENCE */}
              <div className="mt-5 border border-white/10 bg-obsidian px-4 py-3">
                <p className="text-[9px] tracking-[0.2em] text-platinum-muted uppercase">
                  Selected Order
                </p>

                <p className="mt-1 text-xs tracking-wider text-champagne">
                  {orderToDelete.number}
                </p>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setOrderToDelete(null)}
                className="flex-1 border border-white/15 px-4 py-3 text-[11px] tracking-[0.15em] text-platinum uppercase transition hover:border-champagne/50 hover:text-ivory"
              >
                Keep Order
              </button>

              <button
                type="button"
                onClick={handleDeleteOrder}
                className="flex-1 bg-red-500/90 px-4 py-3 text-[11px] font-semibold tracking-[0.15em] text-white uppercase transition hover:bg-red-600"
              >
                Delete Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-xs text-platinum-muted">
          Loading order history...
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}