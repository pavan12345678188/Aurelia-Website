'use client';

import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { Sparkles } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

interface State {
  hasError: boolean;
  errorMessage: string | null;
}

export class WebGLErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Aurelia 3D Viewport Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[340px] w-full flex-col items-center justify-center rounded-xl border border-champagne/25 bg-obsidian-elevated p-8 text-center">
          <Sparkles className="mb-3 h-8 w-8 text-champagne" />
          <p className="font-editorial text-2xl text-ivory">
            {this.props.fallbackTitle ?? '3D Studio Viewport Unavailable'}
          </p>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-platinum-muted">
            {this.props.fallbackSubtitle ??
              'Your current browser context could not initialize WebGL hardware acceleration. Product specifications and configuration controls remain fully accessible.'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}
