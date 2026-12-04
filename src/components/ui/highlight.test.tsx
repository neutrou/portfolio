import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Highlight } from './highlight';

describe('Highlight', () => {
  it('colors the marked words and leaves the rest as plain text', () => {
    const { container } = render(
      <p>
        <Highlight text="Learned [[Angular]] and [[.NET]]." />
      </p>,
    );
    const paragraph = container.querySelector('p');
    expect(paragraph).toHaveTextContent('Learned Angular and .NET.');
    expect(paragraph?.innerHTML).toBe(
      'Learned <span class="text-accent">Angular</span> and <span class="text-accent">.NET</span>.',
    );
  });

  it('adds extra classes to every highlighted word', () => {
    const { container } = render(
      <p>
        <Highlight text="[[web apps]] to [[low-level]]" className="whitespace-nowrap" />
      </p>,
    );
    for (const word of container.querySelectorAll('span')) {
      expect(word).toHaveClass('text-accent', 'whitespace-nowrap');
    }
  });
});
