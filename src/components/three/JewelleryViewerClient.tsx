'use client';

import dynamic from 'next/dynamic';
import type { GLBJewelleryViewerProps } from '@/components/three/GLBJewelleryViewer';

export const JewelleryViewerClient = dynamic<GLBJewelleryViewerProps>(
  () => import('@/components/three/GLBJewelleryViewer').then((m) => m.GLBJewelleryViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[440px] sm:h-[520px] w-full flex-col items-center justify-center rounded-2xl border border-champagne/20 bg-obsidian-elevated">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-champagne/25 border-t-champagne" />
        <p className="mt-3 text-xs tracking-[0.2em] text-champagne uppercase">
          Initializing 3D Studio
        </p>
      </div>
    ),
  }
);
