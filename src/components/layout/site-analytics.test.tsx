import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SiteAnalytics } from './site-analytics';

vi.mock('@vercel/analytics/next', () => ({
  Analytics: () => <i data-testid="vercel-analytics" />,
}));

describe('SiteAnalytics', () => {
  it('renders Vercel Analytics on the live site', () => {
    render(<SiteAnalytics enabled />);
    expect(screen.getByTestId('vercel-analytics')).toBeInTheDocument();
  });

  it('renders nothing elsewhere (no VERCEL_ENV here, as locally and in CI)', () => {
    const { container } = render(<SiteAnalytics />);
    expect(container).toBeEmptyDOMElement();
  });
});
