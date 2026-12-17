import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, type ButtonVariant } from './button';
import { ArrowRightIcon, DownloadIcon } from './icons';

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'tertiary'];

describe('Button: element', () => {
  it.each(VARIANTS)('%s renders a <button type="button"> without href', (variant) => {
    render(<Button variant={variant}>Send</Button>);
    const button = screen.getByRole('button', { name: 'Send' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('keeps an explicit submit type', () => {
    render(
      <Button variant="primary" type="submit">
        Send
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit');
  });

  it.each(VARIANTS)('%s renders a link to a site page with href', (variant) => {
    render(
      <Button variant={variant} href="/en/kit">
        Open kit
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Open kit' })).toHaveAttribute('href', '/en/kit');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each([
    ['external page', 'https://github.com/'],
    ['email', 'mailto:hello@example.com'],
    ['same-page anchor', '#contact'],
  ] as const)('renders a plain link for an %s', (_label, href) => {
    render(
      <Button variant="primary" href={href}>
        Go
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Go' })).toHaveAttribute('href', href);
  });

  it('renders a download link for a file', () => {
    render(
      <Button variant="secondary" href="/cv/cv-en.pdf" download="cv-en.pdf">
        Download CV
        <DownloadIcon size={16} />
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Download CV' });
    expect(link).toHaveAttribute('href', '/cv/cv-en.pdf');
    expect(link).toHaveAttribute('download', 'cv-en.pdf');
  });
});

describe('Button: accessible name', () => {
  it.each(VARIANTS)('%s is named by its label only (icons and brackets are hidden)', (variant) => {
    const { container } = render(
      <Button variant={variant}>
        Let's talk
        <ArrowRightIcon size={18} />
      </Button>,
    );
    expect(screen.getByRole('button', { name: "Let's talk" })).toBeInTheDocument();
    for (const svg of container.querySelectorAll('svg')) {
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('draws two brackets around the secondary face only', () => {
    const { container, rerender } = render(<Button variant="secondary">See my work</Button>);
    const sides = [...container.querySelectorAll('svg[data-bracket]')].map((svg) =>
      svg.classList.contains('left-0') ? 'left' : 'right',
    );
    expect(sides.sort()).toEqual(['left', 'left', 'right', 'right']);
    rerender(<Button variant="primary">See my work</Button>);
    expect(container.querySelectorAll('polyline')).toHaveLength(0);
  });

  it("brackets: the boards' 52px and 56px drawings, 52px shown by default", () => {
    const { container } = render(<Button variant="secondary">See my work</Button>);
    const drawings = [...container.querySelectorAll('svg[data-bracket]')].map((svg) => [
      svg.getAttribute('data-bracket'),
      svg.getAttribute('viewBox'),
      svg.querySelector('polyline')?.getAttribute('points'),
      svg.classList.contains('hidden'),
    ]);
    expect(drawings).toEqual([
      ['52', '0 0 30 52', '28,1.5 16.6,1.5 1.5,26 16.6,50.5 28,50.5', false],
      ['56', '0 0 30 56', '28,1.5 16.6,1.5 1.5,28 16.6,54.5 28,54.5', true],
      ['52', '0 0 30 52', '2,1.5 13.4,1.5 28.5,26 13.4,50.5 2,50.5', false],
      ['56', '0 0 30 56', '2,1.5 13.4,1.5 28.5,28 13.4,54.5 2,54.5', true],
    ]);
  });
});

describe('Button: disabled', () => {
  it.each(VARIANTS)('%s is disabled: not clickable and skipped by Tab', async (variant) => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Button variant={variant} disabled onClick={onClick}>
          Download CV
        </Button>
        <button type="button">Next</button>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Download CV' });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('calls onClick when enabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button variant="secondary" onClick={onClick}>
        Copy email
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Copy email' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('Button: kit state matrix', () => {
  it('exposes a forced state only when asked', () => {
    const { rerender } = render(<Button variant="primary">A</Button>);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-state');
    rerender(
      <Button variant="primary" forceState="hover">
        A
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('data-state', 'hover');
  });
});
