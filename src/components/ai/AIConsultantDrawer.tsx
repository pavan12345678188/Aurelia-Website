'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Send, Sparkles, X } from 'lucide-react';
import { useAureliaStore } from '@/store/useStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';


interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Suggest a timeless sagai solitaire ring',
  'Which bridal haar pairs with Chandni Pear Drops?',
  'Compare Noor Halo vs Tara Panna-Cut Ring',
];

export function AIConsultantPanel({ embedded = false }: { embedded?: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Namaste and welcome to Aurelia Jewellery Advisor. I can help you explore our bridal trousseau collections, sagai solitaires, kangan sizing, and ring customisations grounded in our demonstration catalogue.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            data.reply ||
            data.error ||
            'Unable to reach the Aurelia Jewellery Advisor service right now.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Network error while reaching /api/ai-consultant. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`flex flex-col ${
        embedded
          ? 'h-[600px] border border-champagne/20 bg-obsidian-elevated'
          : 'h-full bg-obsidian'
      }`}
    >
      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-champagne" />
          <p className="text-xs font-semibold tracking-[0.2em] text-champagne uppercase">
            Aurelia Jewellery Advisor
          </p>
        </div>
        <p className="mt-1 text-[11px] text-platinum-muted">
          Personal styling grounded in our Indian jewellery catalogue
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-5">
       {messages.map((m, idx) => (
  <div
    key={idx}
    className={`max-w-[88%] px-4 py-3 text-xs leading-relaxed ${
      m.role === 'user'
        ? 'ml-auto bg-champagne text-obsidian'
        : 'border border-white/10 bg-obsidian-panel text-ivory'
    }`}
  >
    {m.role === 'assistant' ? (
      <div className="space-y-2 break-words [&_a]:text-champagne [&_a]:underline [&_a]:underline-offset-2 [&_h1]:text-sm [&_h2]:text-sm [&_h3]:text-xs [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_li]:ml-4 [&_li]:list-disc [&_ol]:list-decimal [&_p]:mb-2 [&_strong]:font-semibold [&_ul]:space-y-1">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            a: ({ href, children }) => {
              if (href?.startsWith('/')) {
                return <Link href={href}>{children}</Link>;
              }

              return (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              );
            },
          }}
        >
          {m.content}
        </ReactMarkdown>
      </div>
    ) : (
      <p className="whitespace-pre-line">{m.content}</p>
    )}
  </div>
))}
        {loading && (
          <div className="inline-flex items-center gap-2 border border-white/10 bg-obsidian-panel px-4 py-2.5 text-xs text-champagne">
            <span className="h-2 w-2 animate-ping rounded-full bg-champagne" />
            Checking catalogue...
          </div>
        )}
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="border border-champagne/25 bg-obsidian-elevated px-3 py-1 text-[10px] text-platinum transition hover:border-champagne hover:text-ivory"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about sagai rings, bridal haars, or sizing..."
            className="flex-1 border border-white/15 bg-obsidian-elevated px-4 py-2.5 text-xs text-ivory placeholder:text-platinum-muted focus:border-champagne focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-9 w-9 items-center justify-center bg-champagne text-obsidian transition hover:bg-champagne-bright disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export function AIConsultantDrawer() {
  const isOpen = useAureliaStore((s) => s.isAssistantOpen);
  const setOpen = useAureliaStore((s) => s.setAssistantOpen);

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Jewellery Advisor"
          className="fixed right-5 bottom-5 z-30 inline-flex items-center gap-2 border border-champagne/40 bg-obsidian/90 px-4 py-2.5 text-[11px] tracking-[0.18em] text-champagne-bright uppercase shadow-lg backdrop-blur-md transition hover:bg-champagne hover:text-obsidian"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Style Advisor</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-champagne/20 bg-obsidian shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <Link
                href="/consultant"
                onClick={() => setOpen(false)}
                className="text-[11px] tracking-[0.18em] text-champagne uppercase hover:underline"
              >
                Open Full Advisor →
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Advisor"
                className="p-1 text-platinum hover:text-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <AIConsultantPanel />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
