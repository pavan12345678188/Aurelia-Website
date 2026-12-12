'use client';

import React, { useState } from 'react';
import { AIConsultantPanel } from '@/components/ai/AIConsultantDrawer';
import { CheckCircle2, Mail } from 'lucide-react';

export default function ConsultantPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Private Bridal Consultation');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setFeedback('');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFeedback(data.error || 'Could not submit enquiry.');
        return;
      }
      setStatus('sent');
      setFeedback(data.note || 'Enquiry recorded in our Atelier queue.');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('Network error while submitting enquiry.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 border-b border-champagne/15 pb-6">
        <p className="text-xs tracking-[0.24em] text-champagne uppercase">
          Personal Bridal &amp; Styling Guidance
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-ivory sm:text-5xl">
          AI Jewellery Advisor &amp; Atelier Appointment
        </h1>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-platinum-muted sm:text-sm">
          Explore style comparisons, bridal trousseau pairings, and sagai ring suggestions grounded strictly in the Aurelia catalogue.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AIConsultantPanel embedded />
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={submitEnquiry}
            className="rounded-2xl border border-champagne/20 bg-obsidian-elevated p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
              <Mail className="h-4 w-4" />
              Request Human Atelier Appointment
            </div>
            <p className="text-xs text-platinum-muted">
              Submit a bespoke brief for our atelier specialists.
            </p>

            <div>
              <label htmlFor="enq-name" className="block text-[11px] text-platinum-muted">
                Full Name
              </label>
              <input
                id="enq-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="enq-email" className="block text-[11px] text-platinum-muted">
                Email Address
              </label>
              <input
                id="enq-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="enq-subject" className="block text-[11px] text-platinum-muted">
                Consultation Topic
              </label>
              <input
                id="enq-subject"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="enq-message" className="block text-[11px] text-platinum-muted">
                Preferences &amp; Occasion
              </label>
              <textarea
                id="enq-message"
                required
                rows={4}
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share ring setting ideas, bridal suite timeline, or metal preferences..."
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'sending'}
              className="w-full rounded-full bg-champagne px-6 py-3 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase transition hover:bg-champagne-bright disabled:opacity-50"
            >
              {status === 'sending' ? 'Submitting...' : 'Submit Atelier Enquiry'}
            </button>

            {status === 'sent' && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}
            {status === 'error' && (
              <div className="rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
                {feedback}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
