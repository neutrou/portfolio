import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NotFoundPage } from './not-found-page';

// The header's language switcher is a client component using the router.
vi.mock('next/navigation', () => ({
  usePathname: () => '/en/404',
  useRouter: () => ({ push: vi.fn() }),
}));

const stops = () => screen.getByRole('navigation', { name: 'Pick a stop' });

describe('NotFoundPage', () => {
  it('has the shell: header with no current page, main, footer', () => {
    render(<NotFoundPage locale="en" />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(within(screen.getByRole('banner')).queryByRole('link', { current: 'page' })).toBeNull();
  });

  it('says where you are, with the accent and signal words of the board', () => {
    render(<NotFoundPage locale="en" />);
    expect(screen.getByText('Error · 404 · Last stop')).toBeInTheDocument();
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(
      "This is it.It's the end of the line for me.But not for you.",
    );
    expect(within(heading).getByText('for me')).toHaveClass('text-accent');
    expect(within(heading).getByText('not for you')).toHaveClass('text-signal');
  });

  it('offers the three stops, then "You are here" (not a link)', () => {
    render(<NotFoundPage locale="en" />);
    const links = within(stops()).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Home', '/en'],
      ['Projects', '/en/projects'],
      ['About', '/en/about'],
    ]);
    expect(within(stops()).getByText('You are here').closest('a')).toBeNull();
  });

  it('"Keep runnin\'" goes home', () => {
    render(<NotFoundPage locale="en" />);
    expect(screen.getByRole('link', { name: "Keep runnin'" })).toHaveAttribute('href', '/en');
    expect(screen.getByText('Back to the home page')).toBeInTheDocument();
  });

  it('hides the skyline backdrop from assistive technology', () => {
    const { container } = render(<NotFoundPage locale="en" />);
    const skyline = container.querySelector('svg[viewBox="0 0 1440 700"]');
    expect(skyline?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('in French', () => {
    render(<NotFoundPage locale="fr" />);
    expect(screen.getByText('Erreur · 404 · Terminus')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      "Ça y est.C'est la fin de la ligne pour moi.Mais pas pour vous.",
    );
    const links = within(screen.getByRole('navigation', { name: 'Choisissez un arrêt' }))
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]);
    expect(links).toEqual([
      ['Accueil', '/fr'],
      ['Projets', '/fr/projects'],
      ['À propos', '/fr/about'],
    ]);
    expect(screen.getByText('Vous êtes ici')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Reprendre la route' })).toHaveAttribute('href', '/fr');
  });
});
