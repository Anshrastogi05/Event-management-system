function trimTrailingSlash(value = '') {
  return value.replace(/\/+$/, '');
}

function normalizeBackendOrigin(value = '') {
  const trimmedValue = trimTrailingSlash(value.trim());
  return trimmedValue.replace(/\/api$/i, '');
}

// Vite injects import.meta.env in the browser. The fallback keeps this small
// configuration module importable in Node-based unit tests as well.
const viteEnv = import.meta?.env || {};
const configuredApiUrl = normalizeBackendOrigin(viteEnv.VITE_API_URL || '');
const configuredSocketUrl = trimTrailingSlash((viteEnv.VITE_SOCKET_URL || '').trim());
const useSameOrigin =
  String(viteEnv.VITE_USE_SAME_ORIGIN || '').toLowerCase() === 'true';
const sameOrigin =
  useSameOrigin && typeof window !== 'undefined' ? window.location.origin : '';
const localBackendOrigin = 'http://localhost:5050';
const fallbackBackendOrigin = viteEnv.DEV
  ? sameOrigin || localBackendOrigin
  : sameOrigin;

if (viteEnv.PROD && !configuredApiUrl && !sameOrigin) {
  throw new Error('VITE_API_URL is required for production deployments unless VITE_USE_SAME_ORIGIN=true.');
}

export const API_BASE_URL = configuredApiUrl || fallbackBackendOrigin;
export const SOCKET_URL = configuredSocketUrl || configuredApiUrl || fallbackBackendOrigin;

if (viteEnv.PROD && !configuredSocketUrl) {
  console.warn('VITE_SOCKET_URL is not set. Falling back to VITE_API_URL for sockets.');
}
