import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global error filter for optional third-party integrations (e.g. Google Maps when no valid key is provided)
if (typeof window !== 'undefined') {
  // @ts-ignore
  window.__gm_auth_failed = false;

  // @ts-ignore
  window.gm_authFailure = () => {
    // @ts-ignore
    window.__gm_auth_failed = true;
    console.warn('[GoogleMaps] Authentication failed or API key missing. Gracefully using built-in GIS engine.');
  };

  const originalConsoleError = console.error;
  console.error = (...args: any[]) => {
    try {
      const message = args
        .map((a) => (typeof a === 'string' ? a : (a?.message || JSON.stringify(a) || '')))
        .join(' ');
      if (
        message.includes('InvalidKeyMapError') ||
        message.includes('Google Maps JavaScript API error') ||
        message.includes('maps.googleapis.com')
      ) {
        // @ts-ignore
        window.__gm_auth_failed = true;
        console.warn('[GoogleMaps Auth Intercepted] Falling back to built-in GIS cartography:', ...args);
        return;
      }
    } catch {
      // Ignore formatting issues
    }
    originalConsoleError.apply(console, args);
  };

  window.addEventListener(
    'error',
    (event) => {
      if (
        event.message?.includes('InvalidKeyMapError') ||
        event.message?.includes('Google Maps') ||
        (event.filename && event.filename.includes('maps.googleapis.com'))
      ) {
        // @ts-ignore
        window.__gm_auth_failed = true;
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason?.message || String(event.reason || '');
    if (
      reason.includes('InvalidKeyMapError') ||
      reason.includes('Google Maps') ||
      reason.includes('maps.googleapis.com')
    ) {
      // @ts-ignore
      window.__gm_auth_failed = true;
      event.preventDefault();
      event.stopPropagation();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

