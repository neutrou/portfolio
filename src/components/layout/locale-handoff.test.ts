import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  type Handoff,
  rememberLocale,
  restoreHandoff,
  saveHandoff,
  takeHandoff,
} from './locale-handoff';

const STORAGE_KEY = 'locale-switch';
const stored = () => JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Handoff | null;

beforeEach(() => {
  sessionStorage.clear();
  vi.useFakeTimers({ now: new Date('2026-12-03T12:00:00Z') });
});
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('saveHandoff / takeHandoff', () => {
  it('round-trips once, then is gone', () => {
    saveHandoff('fr', 'header:globe');
    expect(stored()).toMatchObject({ locale: 'fr', focus: 'header:globe', scrollY: 0 });
    expect(takeHandoff('fr')).toMatchObject({ locale: 'fr', focus: 'header:globe' });
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(takeHandoff('fr')).toBeUndefined();
  });

  it('is ignored (and cleared) by the other locale', () => {
    saveHandoff('fr', undefined);
    expect(takeHandoff('en')).toBeUndefined();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('expires after 10 seconds', () => {
    saveHandoff('fr', undefined);
    vi.advanceTimersByTime(10_001);
    expect(takeHandoff('fr')).toBeUndefined();
  });

  it.each([
    ['not JSON', '{'],
    ['an unsafe focus key', JSON.stringify({ locale: 'fr', at: Date.now(), focus: 'a"] *' })],
    ['an unknown locale', JSON.stringify({ locale: 'de', at: Date.now() })],
  ])('drops %s', (_label, raw) => {
    sessionStorage.setItem(STORAGE_KEY, raw);
    const handoff = takeHandoff('fr');
    expect(handoff?.focus).toBeUndefined();
    if (raw.includes('"de"') || raw === '{') expect(handoff).toBeUndefined();
  });

  it('records the [data-anchor] closest to the top of the viewport', () => {
    document.body.innerHTML = '<div data-anchor="a"></div><div data-anchor="b"></div>';
    const [a, b] = document.querySelectorAll<HTMLElement>('[data-anchor]');
    const rect = (top: number) => ({ top, bottom: top + 200 }) as DOMRect;
    vi.spyOn(a as HTMLElement, 'getBoundingClientRect').mockReturnValue(rect(-150));
    vi.spyOn(b as HTMLElement, 'getBoundingClientRect').mockReturnValue(rect(50));
    saveHandoff('fr', undefined);
    expect(stored()?.anchor).toEqual({ id: 'b', top: 50 });
  });
});

describe('restoreHandoff', () => {
  const base = { locale: 'fr', at: 0, scrollY: 420 } as const;

  it('puts the anchor back at the same offset', () => {
    document.body.innerHTML = '<section data-anchor="contact"></section>';
    const section = document.querySelector('section') as HTMLElement;
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({ top: 900 } as DOMRect);
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    restoreHandoff({ ...base, anchor: { id: 'contact', top: 120 } });
    expect(scrollBy).toHaveBeenCalledWith({ top: 780, behavior: 'instant' });
  });

  it('falls back to the scroll position without a matching anchor', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    restoreHandoff({ ...base, anchor: { id: 'gone', top: 0 } });
    expect(scrollTo).toHaveBeenCalledWith({ top: 420, behavior: 'instant' });
  });

  it('gives focus back to the same control', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    document.body.innerHTML = '<button data-locale-focus="header:globe">globe</button>';
    restoreHandoff({ ...base, focus: 'header:globe' });
    expect(document.activeElement).toBe(document.querySelector('button'));
  });
});

describe('rememberLocale', () => {
  it('sets NEXT_LOCALE for a year, site-wide', () => {
    const set = vi.spyOn(document, 'cookie', 'set');
    rememberLocale('fr');
    expect(set).toHaveBeenCalledWith('NEXT_LOCALE=fr; Path=/; Max-Age=31536000; SameSite=Lax');
    expect(document.cookie).toContain('NEXT_LOCALE=fr');
  });
});
