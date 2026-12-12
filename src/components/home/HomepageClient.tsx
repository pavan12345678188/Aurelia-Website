'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { COLLECTIONS, DEMONSTRATION_PRODUCTS } from '@/data/catalogue';
import { formatINR } from '@/lib/format';
import { JewelleryViewerClient } from '@/components/three/JewelleryViewerClient';
import { useAureliaStore } from '@/store/useStore';

gsap.registerPlugin(ScrollTrigger);

const HeroNecklaceScene = dynamic(
  () => import('@/components/three/HeroNecklaceScene').then((m) => m.HeroNecklaceScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border border-champagne/25 border-t-champagne" />
          <p className="mt-3 text-[11px] tracking-[0.2em] text-champagne uppercase">
            Preparing 3D Haar
          </p>
        </div>
      </div>
    ),
  }
);

export function HomepageClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lightingPreset = useAureliaStore((s) => s.lightingPreset);
  const setLightingPreset = useAureliaStore((s) => s.setLightingPreset);
  const setAssistantOpen = useAureliaStore((s) => s.setAssistantOpen);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
      });

      if (heroSectionRef.current) {
        ScrollTrigger.create({
          trigger: heroSectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => setScrollProgress(self.progress),
        });
      }

      gsap.utils.toArray<HTMLElement>('.scroll-reveal-card').forEach((card, i) => {
        gsap.from(card, {
          y: 20,
          opacity: 0,
          duration: 0.7,
          delay: (i % 4) * 0.05,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const featuredProducts = DEMONSTRATION_PRODUCTS.filter((p) => p.featured).slice(0, 6);

  return (
    <div ref={rootRef}>
      {/* SECTION 1: AIRY OBSIDIAN HERO WITH SEAMLESS FLOATING 3D HAAR */}
      <section
        ref={heroSectionRef}
        className="relative overflow-hidden bg-obsidian pt-8 pb-16 sm:pt-12 sm:pb-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-0 h-[500px] w-[620px] rounded-full bg-champagne/8 blur-[150px]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-7 lg:col-span-6">
            <p className="hero-reveal text-[11px] tracking-[0.28em] text-champagne uppercase">
              Aurelia Fine Jewellery · Mumbai &amp; Jaipur Atelier
            </p>

            <h1 className="hero-reveal font-editorial text-4xl leading-[1.05] font-normal tracking-tight text-ivory sm:text-6xl lg:text-[4.25rem]">
              Beyond Jewellery.{' '}
              <span className="gold-gradient-text italic">An Expression of Eternity.</span>
            </h1>

            <p className="hero-reveal max-w-lg text-sm leading-relaxed text-platinum-muted sm:text-[15px]">
              Discover exceptional craftsmanship through an immersive world of luxury jewellery,
              where timeless Indian artistry meets advanced technology.
            </p>

            <div className="hero-reveal flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/collections"
                className="inline-flex items-center gap-2.5 bg-champagne px-7 py-3.5 text-[11px] font-semibold tracking-[0.22em] text-obsidian uppercase transition hover:bg-champagne-bright"
              >
                Explore Collections
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/configurator"
                className="inline-flex items-center gap-2.5 border border-champagne/40 px-7 py-3.5 text-[11px] font-medium tracking-[0.22em] text-ivory uppercase transition hover:border-champagne hover:text-champagne-bright"
              >
                Create Your Jewellery
              </Link>
            </div>

            <div className="hero-reveal flex flex-wrap gap-8 border-t border-white/10 pt-6 text-xs">
              <div>
                <p className="font-editorial text-2xl text-champagne-bright">360°</p>
                <p className="mt-0.5 text-[11px] text-platinum-muted">Interactive 3D GLB</p>
              </div>
              <div>
                <p className="font-editorial text-2xl text-champagne-bright">4 Studios</p>
                <p className="mt-0.5 text-[11px] text-platinum-muted">Light &amp; Diya Presets</p>
              </div>
              <div>
                <p className="font-editorial text-2xl text-champagne-bright">Indian Sizing</p>
                <p className="mt-0.5 text-[11px] text-platinum-muted">IN 10–20 · Kangan 2-2 to 2-8</p>
              </div>
            </div>
          </div>

          {/* Borderless Floating 3D Diamond Necklace */}
          <div className="lg:col-span-6">
            <div className="relative h-[380px] w-full sm:h-[490px] lg:h-[560px]">
              <HeroNecklaceScene scrollProgress={scrollProgress} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: LIGHT, AIRY WARM IVORY EDITORIAL SECTION */}
      <section className="ivory-surface border-y border-[#E2D8C7] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold tracking-[0.26em] text-champagne-deep uppercase">
                Where Artistry Meets Innovation
              </p>
              <h2 className="mt-3 font-editorial text-3xl leading-tight text-ivory-ink sm:text-5xl">
                Designed for Indian celebrations, weddings, and quiet everyday heirloom moments.
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-ivory-ink/75 lg:col-span-5">
              Inspect every solitaire, bridal haar, and sculpted kangan in real time with calibrated gold tones, gemstone refraction, and transparent demonstration references.
            </p>
          </div>

          {/* Eight Collections Clean Editorial Index on Warm Ivory */}
          <div className="mt-16 border-t border-[#DCD0BE]">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4">
              {COLLECTIONS.map((col, idx) => (
                <Link
                  key={col.slug}
                  href={`/collections?category=${col.slug}`}
                  className="scroll-reveal-card group flex flex-col justify-between border-b border-[#DCD0BE] py-7 pr-6 transition hover:bg-white/50 sm:px-6 lg:border-r lg:last:border-r-0"
                >
                  <div>
                    <span className="text-[10px] tracking-[0.24em] text-champagne-deep uppercase">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-2 font-editorial text-2xl text-ivory-ink transition group-hover:text-champagne-deep">
                      {col.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ivory-ink/70">
                      {col.tagline}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-ivory-ink uppercase group-hover:text-champagne-deep">
                    Explore
                    <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: AIRY 3D STUDIO PREVIEW */}
      <section className="bg-obsidian py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] tracking-[0.24em] text-champagne uppercase">
                Interactive 3D Atelier
              </p>
              <h2 className="mt-2 font-editorial text-3xl text-ivory sm:text-5xl">
                Inspect Craft Under Four Light Studios
              </h2>
            </div>
            <Link
              href="/configurator"
              className="inline-flex items-center gap-2 border-b border-champagne/40 pb-1 text-[11px] tracking-[0.2em] text-champagne uppercase hover:border-champagne hover:text-champagne-bright"
            >
              Open Ring Customiser
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <JewelleryViewerClient
            glbPath="/models/ring-halo.glb"
            secondaryGlbPath="/models/gem-oval.glb"
            metalId="rose-gold"
            gemstoneId="diamond"
            lightingPreset={lightingPreset}
            onLightingChange={setLightingPreset}
            title="Noor Halo Oval · Demonstration GLB"
            heightClass="h-[400px] sm:h-[480px]"
          />
        </div>
      </section>

      {/* SECTION 4: FEATURED CREATIONS ON WARM IVORY */}
      <section className="ivory-surface border-t border-[#E2D8C7] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.24em] text-champagne-deep uppercase">
                Curated Highlights
              </p>
              <h2 className="mt-2 font-editorial text-3xl text-ivory-ink sm:text-5xl">
                Signature Creations
              </h2>
            </div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 border-b border-ivory-ink/30 pb-1 text-[11px] font-semibold tracking-[0.2em] text-ivory-ink uppercase hover:border-champagne-deep hover:text-champagne-deep"
            >
              View All Pieces
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="scroll-reveal-card group flex flex-col justify-between border border-[#DFD5C3] bg-white/80 transition hover:border-champagne-deep/60 hover:bg-white"
              >
                <div
                  className="relative flex h-52 items-end p-5"
                  style={{ background: product.galleryGradients[0] }}
                >
                  <span className="text-[10px] tracking-[0.22em] text-champagne-bright uppercase">
                    {product.collectionName}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-editorial text-2xl text-ivory-ink group-hover:text-champagne-deep">
                    {product.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ivory-ink/70">
                    {product.shortDescription}
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-[#EAE2D3] pt-4">
                    <div>
                      <p className="text-[10px] tracking-[0.18em] text-ivory-ink/55 uppercase">
                        Demo Estimate
                      </p>
                      <p className="text-sm font-semibold text-ivory-ink">
                        {formatINR(product.priceINR)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium tracking-[0.18em] text-champagne-deep uppercase">
                      Inspect 3D
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: PRIVATE STYLING & VIRTUAL TRY-ON INVITATION */}
      <section className="border-t border-champagne/15 bg-obsidian-elevated py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] tracking-[0.22em] text-champagne uppercase">
              Personal Bridal &amp; Trousseau Guidance
            </p>
            <h2 className="font-editorial text-3xl text-ivory sm:text-4xl">
              Planning a sagai ring or wedding trousseau suite?
            </h2>
            <p className="text-xs leading-relaxed text-platinum-muted">
              Speak with our AI Jewellery Advisor grounded in our catalogue, or preview silhouettes in our permission-gated Virtual Try-On studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="bg-champagne px-6 py-3 text-[11px] font-semibold tracking-[0.18em] text-obsidian uppercase transition hover:bg-champagne-bright"
            >
              Ask Style Advisor
            </button>
            <Link
              href="/try-on"
              className="border border-champagne/40 px-6 py-3 text-[11px] tracking-[0.18em] text-ivory uppercase transition hover:border-champagne hover:text-champagne"
            >
              Virtual Try-On
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
