import React, { Component, ErrorInfo, ReactNode } from 'react';

import { hrefOf } from '../routing';

interface Props { children: ReactNode }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { error: null };

  public static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="mx-auto min-h-screen max-w-2xl px-4 py-24 md:px-8">
        <h1 className="text-3xl font-semibold text-ink">This page could not be shown</h1>
        <p className="mt-3 text-lg text-slate-400">Something broke while drawing it. Reloading usually helps. Your saved results are still in this browser.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.location.reload()} className="rounded bg-cyan-500 px-4 py-2 font-medium text-slate-950 hover:bg-cyan-600">Reload</button>
          <a
            href={hrefOf('#/dashboard')}
            className="rounded border border-slate-600 px-4 py-2 font-medium text-ink hover:border-slate-500"
          >
            Go to the home page
          </a>
        </div>
        <p className="mt-10 text-sm text-slate-500">Error message</p>
        <pre className="mt-1 whitespace-pre-wrap break-words rounded border border-slate-800 bg-slate-900 p-3 font-mono text-xs leading-6 text-slate-300"><code>{this.state.error.message}</code></pre>
      </main>
    );
  }
}
