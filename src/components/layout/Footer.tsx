import Link from 'next/link';
import { COLLECTIONS } from '@/data/catalogue';

export function Footer() {
  return (
    <footer className="border-t border-champagne/15 bg-obsidian pt-16 pb-10 text-platinum">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <h2 className="font-editorial text-3xl tracking-[0.28em] text-ivory">AURELIA</h2>
            <p className="text-[11px] tracking-[0.22em] text-champagne uppercase">
              Where Artistry Meets Innovation.
            </p>
            <p className="text-xs leading-relaxed text-platinum-muted">
              An Indian luxury jewellery digital atelier uniting timeless bridal and festive artistry with interactive 3D craftsmanship.
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.22em] text-champagne uppercase">
              Collections
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-xs text-platinum-muted">
              {COLLECTIONS.map((col) => (
                <li key={col.slug}>
                  <Link
                    href={`/collections?category=${col.slug}`}
                    className="transition hover:text-ivory"
                  >
                    {col.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.22em] text-champagne uppercase">
              Atelier Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-platinum-muted">
              <li>
                <Link href="/configurator" className="transition hover:text-ivory">
                  Bespoke Ring Studio
                </Link>
              </li>
              <li>
                <Link href="/try-on" className="transition hover:text-ivory">
                  Virtual Try-On
                </Link>
              </li>
              <li>
                <Link href="/consultant" className="transition hover:text-ivory">
                  AI Jewellery Advisor
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition hover:text-ivory">
                  Orders &amp; History
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition hover:text-ivory">
                  Atelier Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 border-l border-champagne/20 pl-5">
            
           
            
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-[11px] text-platinum-muted sm:flex-row">
          <p>© {new Date().getFullYear()} AURELIA Fine Jewellery · Tirupati · Vishkapatnam · Hyderabad</p>
        </div>
      </div>
    </footer>
  );
}