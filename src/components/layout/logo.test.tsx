import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Logo } from './logo';

describe('Logo', () => {
  it('shows the name next to a decorative mark', () => {
    const { container } = render(<Logo />);
    expect(screen.getByText('Victor Algranti')).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('names a link by its text', () => {
    render(
      <a href="/">
        <Logo />
      </a>,
    );
    expect(screen.getByRole('link', { name: 'Victor Algranti' })).toBeInTheDocument();
  });
});
