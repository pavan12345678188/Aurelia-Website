import type { Metadata } from 'next';
import { VirtualTryOnClient } from '@/components/tryon/VirtualTryOnClient';

export const metadata: Metadata = {
  title: 'Virtual Jewellery Try-On',
  description:
    'Privacy-first AR-ready virtual jewellery try-on studio with explicit camera permission and interactive 3D GLB overlay controls.',
  alternates: { canonical: '/try-on' },
};

export default function TryOnPage() {
  return <VirtualTryOnClient />;
}
