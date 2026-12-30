import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const nativeFetch = window.fetch.bind(window);
const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  const rewritten = url.startsWith('/api') && apiBase ? `${apiBase}${url}` : url;
  return nativeFetch(rewritten, { credentials: 'include', ...init });
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
