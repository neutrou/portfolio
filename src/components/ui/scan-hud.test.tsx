import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScanHud } from './scan-hud';

describe('ScanHud', () => {
  it('is entirely hidden from assistive tech', () => {
    const { container } = render(<ScanHud />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the design labels, and the live UTC offset bottom-right', () => {
    const { container } = render(<ScanHud />);
    const text = container.textContent ?? '';
    for (const label of ['SCAN · 01', '● LIVE', 'MODE · BUILD']) expect(text).toContain(label);
    expect(text).toMatch(/UTC\+[12]/);
  });

  it('takes custom corner labels', () => {
    const { container } = render(<ScanHud topLeft="SCAN · 02" bottomLeft="MODE · SHIP" />);
    expect(container.textContent).toContain('SCAN · 02');
    expect(container.textContent).toContain('MODE · SHIP');
  });

  it('animates 12 parts, each with an animate-* token', () => {
    const { container } = render(<ScanHud />);
    const animated = [...container.querySelectorAll('[class*="animate-"]')].map(
      (el) => el.getAttribute('class')?.match(/animate-[\w-]+/)?.[0],
    );
    expect(animated).toEqual([
      'animate-blink',
      'animate-spin-60',
      'animate-spin-40',
      'animate-spin-10',
      'animate-spin-reverse-16',
      'animate-spin-reverse-30',
      'animate-spin-reverse-24',
      'animate-spin-5',
      'animate-spin-30',
      'animate-spin-reverse-12',
      'animate-spin-8',
      'animate-hud-pulse',
    ]);
  });
});
