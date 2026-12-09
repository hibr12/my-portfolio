// Only public URLs belong in VITE_* variables. Deployment tokens stay server-side.
export const API_BASE = (import.meta.env?.VITE_API_URL || '/api').replace(/\/+$/, '');
export const API_TIMEOUT = 60000;
