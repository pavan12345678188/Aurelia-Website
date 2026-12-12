'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Menu, ShoppingBag, User, X, Wallet } from 'lucide-react';
import { useAureliaStore } from '@/store/useStore';

const NAV_LINKS = [
  { href: '/collections', label: 'Collections' },
  { href: '/configurator', label: 'Customise' },
  { href: '/try-on', label: 'Try-On' },
  { href: '/consultant', label: 'Advisor' },
  { href: '/orders', label: 'Orders' },
];

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  
  const cart = useAureliaStore((s) => s.cart);
  const wishlist = useAureliaStore((s) => s.wishlist);
  const setCartOpen = useAureliaStore((s) => s.setCartOpen);
  
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) setAccount(accounts[0]);
        })
        .catch((err: any) => console.error('Error fetching accounts:', err));

      const handleAccountsChanged = (accounts: string[]) => {
        setAccount(accounts.length > 0 ? accounts[0] : null);
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      return () => {
        if (window.ethereum?.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        }
      };
    }
  }, []);

  const handleConnectWallet = async () => {
    if (typeof window === 'undefined' || !window.ethereum) return;
    try {
      setIsConnecting(true);
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) setAccount(accounts[0]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <>
      {/* Fixed-height, robust layout header strip */}
      <header className="sticky top-0 z-40 w-full h-16 sm:h-20 border-b border-champagne/12 bg-obsidian/90 backdrop-blur-md">
        <div className="mx-auto h-full max-w-7xl flex items-center justify-between px-4 sm:px-8">
          
          {/* Left Block: Menu Trigger Button & Logo */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 text-platinum transition hover:text-champagne lg:hidden shrink-0 flex items-center justify-center"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            <Link href="/" className="group flex flex-col justify-center min-w-0">
              <span className="font-editorial text-lg sm:text-2xl tracking-[0.2em] sm:tracking-[0.3em] text-ivory transition group-hover:text-champagne-bright truncate leading-none">
                AURELIA
              </span>
              <span className="hidden whitespace-nowrap text-[9px] tracking-[0.28em] text-champagne/80 uppercase xl:block mt-1">
                Fine Indian Atelier
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap text-[11px] tracking-[0.2em] uppercase transition ${
                    active ? 'text-champagne-bright font-medium' : 'text-ivory/75 hover:text-champagne'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Block: Action Utilities with restricted mobile widths */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={handleConnectWallet}
              disabled={isConnecting}
              className="p-2 text-ivory/75 transition hover:text-champagne flex items-center justify-center"
              title={account ? `Connected: ${account}` : 'Connect Wallet'}
            >
              <Wallet className={`h-4.5 w-4.5 ${account ? 'text-champagne-bright' : ''}`} />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 text-ivory/75 transition hover:text-champagne flex items-center justify-center"
            >
              <Heart className="h-4.5 w-4.5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-champagne text-[8px] font-semibold text-obsidian">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              href="/auth"
              aria-label="Customer account"
              className="p-2 text-ivory/75 transition hover:text-champagne flex items-center justify-center"
            >
              <User className="h-4.5 w-4.5" />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open jewellery bag"
              className="inline-flex items-center gap-1 border-b border-champagne/40 pb-0.5 ml-1 text-[11px] tracking-[0.15em] text-ivory uppercase transition hover:border-champagne hover:text-champagne-bright h-8"
            >
              <ShoppingBag className="h-4 w-4 text-champagne shrink-0" />
              <span className="text-champagne-bright">({totalItems})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex w-72 max-w-[85vw] h-full flex-col justify-between border-r border-champagne/15 bg-obsidian p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-editorial text-2xl tracking-[0.28em] text-ivory">AURELIA</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1 text-platinum hover:text-ivory transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <nav aria-label="Mobile navigation" className="mt-8 flex flex-col gap-6">
                {NAV_LINKS.map((link) => {
                  const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`text-sm tracking-[0.22em] uppercase transition-colors ${
                        active ? 'text-champagne-bright font-medium' : 'text-ivory/80 hover:text-champagne'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div className="mt-12 pt-4 border-t border-white/5">
            
               
            </div>
          </div>
        </div>
      )}
    </>
  );
}
