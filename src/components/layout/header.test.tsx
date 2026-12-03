import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Header } from './header';

// The language switcher inside the header is a client component using the router.
vi.mock('next/navigation', () => ({
  usePathname: () => '/en',
  useRouter: () => ({ push: vi.fn() }),
}));

const nav = () => screen.getByRole('navigation');
/** The page links (the language links sit in their own group at the end). */
const navLinks = () =>
  within(nav())
    .getAllByRole('link')
    .filter((link) => !link.closest('[role="group"]'));

describe('Header', () => {
  it('is the banner landmark with a labelled main nav', () => {
    render(<Header locale="en" current="home" />);
    expect(screen.getByRole('banner')).toContainElement(nav());
    expect(nav()).toHaveAccessibleName('Main');
  });

  it.each([
    ['en', ['Home', 'Projects', 'About'], ['/en', '/en/projects', '/en/about']],
    ['fr', ['Accueil', 'Projets', 'À propos'], ['/fr', '/fr/projects', '/fr/about']],
  ] as const)('links to the %s pages with localized labels', (locale, labels, hrefs) => {
    render(<Header locale={locale} />);
    expect(navLinks().map((link) => link.textContent)).toEqual(labels);
    expect(navLinks().map((link) => link.getAttribute('href'))).toEqual(hrefs);
  });

  it.each(['home', 'projects', 'about'] as const)('marks only %s as the current page', (page) => {
    render(<Header locale="en" current={page} />);
    const current = navLinks().filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute('href', page === 'home' ? '/en' : `/en/${page}`);
    // The others carry no aria-current at all (not even "false").
    expect(navLinks().filter((link) => link.hasAttribute('aria-current'))).toHaveLength(1);
  });

  it('ends the nav with the language switcher (links on desktop, globe on mobile)', () => {
    render(<Header locale="fr" />);
    const group = within(nav()).getByRole('group', { name: 'Langue' });
    expect(
      within(group)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['FR', 'EN']);
    expect(
      within(nav()).getByRole('button', { name: 'Langue\u00a0: Français' }),
    ).toBeInTheDocument();
  });

  it('marks nothing as current when no page matches (404)', () => {
    render(<Header locale="en" />);
    for (const link of navLinks()) expect(link).not.toHaveAttribute('aria-current');
  });

  it('logo links home, named by the site name (desktop) and "Home" (mobile, mark only)', () => {
    render(<Header locale="fr" />);
    const logo = within(screen.getByRole('banner')).getAllByRole('link')[0];
    expect(logo).toHaveAttribute('href', '/fr');
    // jsdom applies no CSS: both texts are present; the breakpoint shows one.
    expect(logo).toHaveTextContent('Victor Algranti');
    expect(within(logo as HTMLElement).getByText('Accueil')).toHaveClass('sr-only', 'md:hidden');
  });
});
