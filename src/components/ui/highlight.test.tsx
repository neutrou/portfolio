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

  it.each([
    [
      'adjacent highlights, no empty parts',
      '[[20+]][[150]]',
      '<span class="text-accent">20+</span><span class="text-accent">150</span>',
    ],
    ['plain text only', 'No markers.', 'No markers.'],
    ['an empty string', '', ''],
    [
      'spaces inside a highlight',
      'From [[web apps]].',
      'From <span class="text-accent">web apps</span>.',
    ],
  ])('%s', (_case, text, html) => {
    const { container } = render(
      <p>
        <Highlight text={text} />
      </p>,
    );
    expect(container.querySelector('p')?.innerHTML).toBe(html);
  });

  it('colors the marked words in signal with tone="signal"', () => {
    const { container } = render(
      <p>
        <Highlight text="But [[not for you]]." tone="signal" />
      </p>,
    );
    expect(container.querySelector('p')?.innerHTML).toBe(
      'But <span class="text-signal">not for you</span>.',
    );
  });

  it('adds extra classes to every highlighted word', () => {
    const { container } = render(
      <p>
        <Highlight text="[[web apps]] to [[low-level]]" highlightClassName="whitespace-nowrap" />
      </p>,
    );
    for (const word of container.querySelectorAll('span')) {
      expect(word).toHaveClass('text-accent', 'whitespace-nowrap');
    }
  });
});
