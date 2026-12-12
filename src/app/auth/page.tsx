'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogOut, ShieldAlert, UserCheck } from 'lucide-react';
import {
  createSupabaseBrowserClient,
  isSupabaseClientConfigured,
} from '@/lib/supabase/client';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

  const supabaseConfigured = isSupabaseClientConfigured();

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserEmail(data.user?.email ?? null);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(
        'Supabase authentication requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        setStatusMessage(
          'Registration submitted. Check your inbox to confirm your email address if email confirmation is enabled.'
        );
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setCurrentUserEmail(data.user?.email ?? email);
        setStatusMessage('Signed in to Maison Aurelia.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setCurrentUserEmail(null);
    setStatusMessage('Signed out.');
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-champagne/25 bg-obsidian-elevated p-8">
        <p className="text-xs tracking-[0.24em] text-champagne uppercase">
          Aurelia Client Portal
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-ivory">
          {currentUserEmail
            ? 'Client Account'
            : mode === 'login'
            ? 'Welcome Back'
            : 'Create Customer Account'}
        </h1>

       
        {currentUserEmail ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
              <UserCheck className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold text-ivory">Signed in as</p>
                <p>{currentUserEmail}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                href="/orders"
                className="flex-1 rounded-full bg-champagne px-5 py-3 text-center text-xs font-semibold tracking-[0.16em] text-obsidian uppercase"
              >
                Order History
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-xs text-ivory hover:border-red-400"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 flex rounded-full border border-white/15 bg-obsidian p-1 text-xs">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 rounded-full py-2 tracking-wider uppercase transition ${
                  mode === 'login' ? 'bg-champagne text-obsidian font-semibold' : 'text-platinum-muted'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 rounded-full py-2 tracking-wider uppercase transition ${
                  mode === 'register'
                    ? 'bg-champagne text-obsidian font-semibold'
                    : 'text-platinum-muted'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-[11px] text-platinum-muted">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-[11px] text-platinum-muted">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="auth-pass" className="block text-[11px] text-platinum-muted">
                  Password
                </label>
                <input
                  id="auth-pass"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-champagne px-6 py-3 text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition hover:bg-champagne-bright disabled:opacity-50"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>

              {statusMessage && (
                <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  {statusMessage}
                </p>
              )}
              {errorMessage && (
                <p className="rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
                  {errorMessage}
                </p>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
}
