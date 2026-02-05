
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => {
        console.log('PWA: Service Worker Activado', reg.scope);
      })
      .catch(err => console.error('PWA: Error Crítico SW', err));
  });
}

window.addEventListener('beforeinstallprompt', (e: any) => {
  console.log('PWA: Evento antes de instalar capturado');
  e.preventDefault();
  (window as any).deferredPrompt = e;
  // Unificado con el nombre que espera Header.tsx
  window.dispatchEvent(new CustomEvent('pwa-ready-to-install'));
});

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("No se encontró el elemento root");

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
