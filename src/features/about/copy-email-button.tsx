'use client';

import { useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { cx } from '@/lib/cx';

type CopyStatus = 'idle' | 'copied' | 'failed';

const RESET_AFTER_MS = 4000;

/* Kept outside React: a language switch remounts the page, and the status must survive it. */
let status: CopyStatus = 'idle';
let resetTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function setStatus(next: CopyStatus) {
  status = next;
  for (const listener of listeners) listener();
}

function showResult(result: CopyStatus) {
  clearTimeout(resetTimer);
  setStatus(result);
  resetTimer = setTimeout(() => setStatus('idle'), RESET_AFTER_MS);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

type CopyEmailButtonProps = {
  email: string;
  labels: { copy: string; copied: string; selectToCopy: string; pressAndHoldToCopy: string };
};

export function CopyEmailButton({ email, labels }: CopyEmailButtonProps) {
  const current = useSyncExternalStore(
    subscribe,
    () => status,
    () => 'idle' as const,
  );

  const copy = async () => {
    try {
      // Undefined outside HTTPS: the TypeError is a failed copy like any other.
      await navigator.clipboard.writeText(email);
      showResult('copied');
    } catch {
      showResult('failed');
    }
  };

  const result =
    current === 'failed' ? (
      <>
        <span className="pointer-coarse:hidden">{labels.selectToCopy}</span>
        <span className="not-pointer-coarse:hidden">{labels.pressAndHoldToCopy}</span>
      </>
    ) : (
      current === 'copied' && labels.copied
    );

  return (
    <>
      <Button
        variant="secondary"
        onClick={copy}
        className={cx(
          'btn-h-56 [--btn-fs:15px] md:[--btn-fs:16px] md:[--btn-px:34px]',
          'max-md:flex max-md:[&>span]:flex-1 max-md:[&>span]:justify-center',
        )}
      >
        {result || labels.copy}
      </Button>
      {/* Outside the button: screen readers don't reliably announce a live region inside one. */}
      <span role="status" className="sr-only">
        {result}
      </span>
    </>
  );
}
