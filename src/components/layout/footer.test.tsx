import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Footer } from './footer';

const footer = () => screen.getByRole('contentinfo');

describe('Footer', () => {
  it('shows the fixed 2026 copyright', () => {
    render(<Footer locale="en" />);
    expect(footer()).toHaveTextContent('© 2026 Victor Algranti');
  });

  it.each([
    ['en', 'Email'],
    ['fr', 'E-mail'],
  ] as const)('links GitHub, LinkedIn and email (%s)', (locale, email) => {
    render(<Footer locale={locale} />);
    const links = within(footer()).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['GitHub', 'https://github.com/neutrou'],
      ['LinkedIn', 'https://www.linkedin.com/in/victor-algranti'],
      [email, 'mailto:victoralgranti@icloud.com'],
    ]);
  });

  it('has a top border by default, and none when asked (Projects)', () => {
    const { rerender } = render(<Footer locale="en" />);
    expect(footer()).toHaveClass('border-t');
    rerender(<Footer locale="en" topBorder={false} />);
    expect(footer()).not.toHaveClass('border-t');
  });

  it('uses the compact desktop padding when asked (Projects)', () => {
    const { rerender } = render(<Footer locale="en" />);
    expect(footer()).toHaveClass('md:pt-6', 'md:pb-8');
    rerender(<Footer locale="en" compact />);
    expect(footer()).toHaveClass('md:pt-5', 'md:pb-6');
    expect(footer()).not.toHaveClass('md:pt-6');
  });
});
