export const DEFAULT_SITE_URL = 'https://aerofolio-3d.vercel.app';

const PREVIEW_HOST_PATTERN =
  /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$|\.run\.app$|\.webcontainer\.io$/i;

/**
 * Resolves the canonical public origin for SEO tags (`canonical`, `og:url`).
 * Priority:
 * 1. Explicit `VITE_SITE_URL` env var (set when connecting a custom domain).
 * 2. Live production origin when hosted on a custom or permanent domain.
 * 3. `DEFAULT_SITE_URL` fallback during local dev or temporary preview hosts.
 */
export function getCanonicalOrigin(): string {
  const configured =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL
      ? String(import.meta.env.VITE_SITE_URL).trim().replace(/\/+$/, '')
      : '';

  if (configured && /^https?:\/\//i.test(configured)) {
    return configured;
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    const hostname = window.location.hostname || '';
    if (hostname && !PREVIEW_HOST_PATTERN.test(hostname)) {
      return window.location.origin.replace(/\/+$/, '');
    }
  }

  return DEFAULT_SITE_URL;
}
