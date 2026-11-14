// Defensive patch: Ensure window.fetch has a setter for extension interceptors
try {
  const nativeFetch = window.fetch;
  let activeFetch = typeof nativeFetch === 'function' ? nativeFetch.bind(window) : nativeFetch;
  Object.defineProperty(window, 'fetch', {
    configurable: true,
    enumerable: true,
    get: () => activeFetch,
    set: (val: any) => {
      activeFetch = val;
    },
  });
} catch (_) {}

import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
