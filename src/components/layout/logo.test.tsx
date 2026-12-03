import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Logo, LogoMark } from './logo';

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

  it('mark: 36px by default, and a size class replaces it', () => {
    const { container } = render(
      <>
        <LogoMark />
        <LogoMark className="size-8 md:size-9" />
      </>,
    );
    const [standard, sized] = container.querySelectorAll('svg');
    expect(standard).toHaveClass('size-9');
    expect(sized).toHaveClass('size-8', 'md:size-9');
    expect(sized?.getAttribute('class')?.split(' ')).not.toContain('size-9');
  });
});
