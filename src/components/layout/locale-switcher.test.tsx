import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocaleSwitcher } from './locale-switcher';

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({
  usePathname: () => window.location.pathname,
  useRouter: () => router,
}));

const EN = { ariaLabel: 'Language', globeButtonAriaLabel: 'Language: English' };

beforeEach(() => {
  window.history.replaceState(null, '', '/en/about?category=web-app#contact');
  sessionStorage.clear();
  // biome-ignore lint/suspicious/noDocumentCookie: resetting the test cookie
  document.cookie = 'NEXT_LOCALE=; Max-Age=0; Path=/';
  router.push.mockReset();
});
afterEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('desktop: FR / EN links', () => {
  const links = () => within(screen.getByRole('group', { name: 'Language' })).getAllByRole('link');

  it('links FR then EN to the same page, the current one marked', () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="desktop" />);
    expect(links().map((link) => link.textContent)).toEqual(['FR', 'EN']);
    const [fr, en] = links();
    expect(fr).toHaveAccessibleName('FR Français');
    expect(fr).toHaveAttribute('href', '/fr/about');
    expect(fr).toHaveAttribute('lang', 'fr');
    expect(fr).toHaveAttribute('hreflang', 'fr');
    expect(fr).not.toHaveAttribute('aria-current');
    expect(en).toHaveAccessibleName('EN English');
    expect(en).toHaveAttribute('href', '/en/about');
    expect(en).toHaveAttribute('aria-current', 'true');
  });

  it('switches client-side, keeping query and hash, and remembers the choice', async () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="desktop" />);
    await userEvent.click(screen.getByRole('link', { name: 'FR Français' }));
    expect(router.push).toHaveBeenCalledWith('/fr/about?category=web-app#contact', {
      scroll: false,
    });
    expect(document.cookie).toContain('NEXT_LOCALE=fr');
    expect(JSON.parse(sessionStorage.getItem('locale-switch') ?? '{}')).toMatchObject({
      locale: 'fr',
      focus: 'header:fr',
    });
  });

  it('does nothing for the current language', async () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="desktop" />);
    await userEvent.click(screen.getByRole('link', { name: 'EN English' }));
    expect(router.push).not.toHaveBeenCalled();
    expect(document.cookie).not.toContain('NEXT_LOCALE=');
  });

  it('lets a modified click open the full URL elsewhere, without a hand-off', () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="desktop" />);
    const fr = screen.getByRole('link', { name: 'FR Français' });
    fireEvent.click(fr, { ctrlKey: true });
    expect(router.push).not.toHaveBeenCalled();
    expect(fr).toHaveAttribute('href', '/fr/about?category=web-app#contact');
    expect(sessionStorage.getItem('locale-switch')).toBeNull();
  });
});

describe('mobile: globe menu', () => {
  const button = () => screen.getByRole('button', { name: 'Language: English' });
  /** Found through the button: a hidden menu has no accessible name to query by. */
  const menu = () =>
    document.getElementById(button().getAttribute('aria-controls') ?? '') as HTMLElement;

  it('is a closed menu button by default', () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="mobile" />);
    expect(button()).toHaveAttribute('aria-haspopup', 'true');
    expect(button()).toHaveAttribute('aria-expanded', 'false');
    expect(button()).toHaveAttribute('aria-controls', menu().id);
    expect(menu()).not.toBeVisible();
  });

  it('opens on click with focus on the current language, items as radios', async () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="mobile" />);
    await userEvent.click(button());
    expect(button()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu', { name: 'Language' })).toBe(menu());
    const items = within(menu()).getAllByRole('menuitemradio');
    expect(items.map((item) => item.textContent)).toEqual(['FrançaisFR', 'English']);
    expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual(['false', 'true']);
    expect(items[0]).toHaveAttribute('href', '/fr/about');
    expect(items[0]).toHaveAttribute('lang', 'fr');
    expect(items[1]).toHaveFocus();
  });

  it('arrows move and wrap; Escape closes and returns focus', async () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="mobile" />);
    button().focus();
    await userEvent.keyboard('{Enter}');
    const [fr, en] = within(menu()).getAllByRole('menuitemradio');
    expect(en).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(fr).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(en).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(fr).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(menu()).not.toBeVisible();
    expect(button()).toHaveFocus();
    expect(button()).toHaveAttribute('aria-expanded', 'false');
  });

  it('ArrowUp on the button opens on the last item', async () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="mobile" />);
    button().focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(within(menu()).getAllByRole('menuitemradio')[1]).toHaveFocus();
  });

  it('closes on a press outside, and on Tab', async () => {
    render(
      <>
        <LocaleSwitcher locale="en" labels={EN} variant="mobile" />
        <p>outside</p>
      </>,
    );
    await userEvent.click(button());
    await userEvent.click(screen.getByText('outside'));
    expect(menu()).not.toBeVisible();
    expect(button()).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(button());
    await userEvent.tab();
    expect(menu()).not.toBeVisible();
  });

  it('picking the current language just closes the menu', async () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="mobile" />);
    await userEvent.click(button());
    await userEvent.click(within(menu()).getByRole('menuitemradio', { name: 'English' }));
    expect(router.push).not.toHaveBeenCalled();
    expect(menu()).not.toBeVisible();
    expect(button()).toHaveFocus();
  });

  it('picking the other language switches, handing focus to the globe', async () => {
    render(<LocaleSwitcher locale="en" labels={EN} variant="mobile" />);
    button().focus();
    await userEvent.keyboard('{Enter}{ArrowDown} ');
    expect(router.push).toHaveBeenCalledWith('/fr/about?category=web-app#contact', {
      scroll: false,
    });
    expect(JSON.parse(sessionStorage.getItem('locale-switch') ?? '{}')).toMatchObject({
      locale: 'fr',
      focus: 'header:globe',
    });
  });
});

it('on mount, takes the hand-off meant for its locale', () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  sessionStorage.setItem(
    'locale-switch',
    JSON.stringify({ locale: 'fr', at: Date.now(), scrollY: 300, focus: 'header:globe' }),
  );
  render(
    <LocaleSwitcher
      locale="fr"
      labels={{ ariaLabel: 'Langue', globeButtonAriaLabel: 'Langue : Français' }}
    />,
  );
  expect(scrollTo).toHaveBeenCalledWith({ top: 300, behavior: 'instant' });
  expect(screen.getByRole('button', { name: 'Langue : Français' })).toHaveFocus();
  expect(sessionStorage.getItem('locale-switch')).toBeNull();
});
