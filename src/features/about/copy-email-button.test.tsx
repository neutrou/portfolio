import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CopyEmailButton } from './copy-email-button';

const EMAIL = 'someone@example.com';
const LABELS = {
  copy: 'Copy address',
  copied: 'Copied',
  selectToCopy: 'Select to copy',
  pressAndHoldToCopy: 'Press and hold to copy',
};

const stubClipboard = (clipboard: { writeText: (text: string) => Promise<void> } | undefined) =>
  vi.stubGlobal('navigator', { clipboard });
const renderButton = () => render(<CopyEmailButton email={EMAIL} labels={LABELS} />);
const click = () =>
  act(async () => {
    fireEvent.click(screen.getByRole('button'));
  });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('CopyEmailButton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    // The status outlives the component: let it reset before the next test.
    act(() => vi.runAllTimers());
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('copies the address, says so and announces it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard({ writeText });
    renderButton();
    expect(screen.getByRole('button')).toHaveTextContent('Copy address');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(EMAIL);
    expect(screen.getByRole('button')).toHaveTextContent('Copied');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
  });

  it.each([
    ['the browser refuses', { writeText: () => Promise.reject(new Error('denied')) }],
    ['there is no clipboard API', undefined],
  ])('says how to copy by hand when %s', async (_, clipboard) => {
    stubClipboard(clipboard);
    renderButton();
    await click();
    for (const role of ['button', 'status']) {
      expect(screen.getByRole(role)).toHaveTextContent('Select to copy');
      expect(screen.getByRole(role)).toHaveTextContent('Press and hold to copy');
    }
  });

  it('goes back to "Copy address" 4 seconds after the last click', async () => {
    stubClipboard({ writeText: () => Promise.resolve() });
    renderButton();
    await click();
    wait(3000);
    await click();
    wait(3999);
    expect(screen.getByRole('button')).toHaveTextContent('Copied');
    wait(1);
    expect(screen.getByRole('button')).toHaveTextContent('Copy address');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('keeps its status, and its countdown, when the page is remounted', async () => {
    stubClipboard({ writeText: () => Promise.resolve() });
    const { unmount } = renderButton();
    await click();
    wait(2000);
    unmount();
    render(<CopyEmailButton email={EMAIL} labels={{ ...LABELS, copied: 'Copiée' }} />);
    expect(screen.getByRole('button')).toHaveTextContent('Copiée');
    wait(2000);
    expect(screen.getByRole('button')).toHaveTextContent('Copy address');
  });
});
