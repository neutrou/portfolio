import { isLocale, LOCALE_COOKIE, type Locale } from '@/i18n/config';

/*
 * What a language switch carries from one locale's page to the other's.
 * /en/x and /fr/x are different pages, so the new one restores, once:
 *   - scroll: the topmost visible [data-anchor] element (same ids in both
 *     locales) goes back to the same offset from the viewport top. An element,
 *     not a pixel offset: French text is longer, so pixels land elsewhere.
 *     Without anchors, the raw scroll position is kept.
 *   - focus: if a switcher control had it, the same control gets it back
 *     ([data-locale-focus] key).
 * Stored in sessionStorage under one key, read once and cleared on mount.
 */

const KEY = 'locale-switch';
/** A hand-off older than this is stale (e.g. an abandoned switch). */
const MAX_AGE_MS = 10_000;
const FOCUS_KEY = /^[\w:-]+$/;

export type Handoff = {
  locale: Locale;
  at: number;
  scrollY: number;
  anchor?: { id: string; top: number } | undefined;
  focus?: string | undefined;
};

/** The [data-anchor] element closest to the top of the viewport, among those on screen. */
function topAnchor(): Handoff['anchor'] {
  let best: { id: string; top: number } | undefined;
  for (const element of document.querySelectorAll<HTMLElement>('[data-anchor]')) {
    const { top, bottom } = element.getBoundingClientRect();
    const id = element.dataset['anchor'];
    if (!id || bottom <= 0 || top >= window.innerHeight) continue;
    if (!best || Math.abs(top) < Math.abs(best.top)) best = { id, top };
  }
  return best;
}

export function saveHandoff(locale: Locale, focus: string | undefined): void {
  const handoff: Handoff = {
    locale,
    at: Date.now(),
    scrollY: window.scrollY,
    anchor: topAnchor(),
    focus,
  };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(handoff));
  } catch {
    // Storage full or blocked: the switch still works, without carry-over.
  }
}

/** The pending hand-off for this locale, removed from storage. */
export function takeHandoff(locale: Locale): Handoff | undefined {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
  } catch {
    return undefined;
  }
  if (!raw) return undefined;
  try {
    const value = JSON.parse(raw) as Partial<Handoff>;
    const fresh = typeof value.at === 'number' && Date.now() - value.at <= MAX_AGE_MS;
    if (!fresh || value.locale !== locale || !isLocale(value.locale)) return undefined;
    return {
      locale: value.locale,
      at: value.at as number,
      scrollY: typeof value.scrollY === 'number' ? value.scrollY : 0,
      anchor:
        value.anchor && typeof value.anchor.id === 'string' && typeof value.anchor.top === 'number'
          ? value.anchor
          : undefined,
      focus:
        typeof value.focus === 'string' && FOCUS_KEY.test(value.focus) ? value.focus : undefined,
    };
  } catch {
    return undefined;
  }
}

export function restoreHandoff({ anchor, scrollY, focus }: Handoff): void {
  const target = anchor
    ? [...document.querySelectorAll<HTMLElement>('[data-anchor]')].find(
        (element) => element.dataset['anchor'] === anchor.id,
      )
    : undefined;
  if (target && anchor) {
    window.scrollBy({ top: target.getBoundingClientRect().top - anchor.top, behavior: 'instant' });
  } else {
    window.scrollTo({ top: scrollY, behavior: 'instant' });
  }
  if (focus) {
    document.querySelector<HTMLElement>(`[data-locale-focus="${focus}"]`)?.focus({
      preventScroll: true,
    });
  }
}

/** Remembers the choice for unprefixed URLs (`/` → the proxy reads it). */
export function rememberLocale(locale: Locale): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  // biome-ignore lint/suspicious/noDocumentCookie: one first-party preference cookie; the Cookie Store API isn't available in every browser this site supports
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}
