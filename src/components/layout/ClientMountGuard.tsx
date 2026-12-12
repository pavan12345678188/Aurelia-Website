'use client';

import React, { useState, useEffect } from 'react';

export function ClientMountGuard({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // 🔐 GLOBAL SHIELD: Silence unhandled rejections originating from MetaMask's session restoration
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const errorMsg = event.reason?.message || String(event.reason);
      if (errorMsg.includes('MetaMask') || errorMsg.includes('ethereum')) {
        event.preventDefault(); // Stop the error overlay from popping up on screen
        console.warn('🔒 Diverted MetaMask extension session race-condition gracefully.');
      }
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    setMounted(true);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  if (!mounted) return null;

  return <>{children}</>;
}
