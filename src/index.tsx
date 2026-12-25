
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { placeAt } from './routing';
import './bootstrap-grid.scss';
import './index.css';

declare global {
  interface Window {
    plausible?: ((...args: unknown[]) => void) & {
      init?: (options?: Record<string, unknown>) => void;
      o?: Record<string, unknown>;
      q?: unknown[][];
    };
  }
}

window.plausible = window.plausible || function (...args: unknown[]) {
  (window.plausible!.q = window.plausible!.q || []).push(args);
};
window.plausible.init = window.plausible.init || function (options?: Record<string, unknown>) {
  window.plausible!.o = options || {};
};
window.plausible.init();

import { ErrorBoundary } from './components/ErrorBoundary';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const app = (
  <React.StrictMode>
    <ErrorBoundary>
      <App initialPlace={placeAt(window.location.pathname)} />
    </ErrorBoundary>
  </React.StrictMode>
);

// Published pages arrive already drawn and React takes them over; the development server sends an empty shell
if (rootElement.dataset.drawn === 'true') ReactDOM.hydrateRoot(rootElement, app);
else ReactDOM.createRoot(rootElement).render(app);
