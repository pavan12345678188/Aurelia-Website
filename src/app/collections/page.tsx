import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CollectionsClient } from '@/components/commerce/CollectionsClient';

export const metadata: Metadata = {
  title: 'Collections',
  description:
    'Browse all eight Aurelia luxury jewellery collections: Engagement Rings, Diamond Rings, Gold Necklaces, Bridal Jewellery, Earrings, Bracelets, Bangles, and Luxury Collections.',
  alternates: { canonical: '/collections' },
};

export default function CollectionsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-center text-xs text-platinum-muted">
          Loading collections...
        </div>
      }
    >
      <CollectionsClient />
    </Suspense>
  );
}
