'use client';

import { type ReactNode, useState } from 'react';

/**
 * Wraps animated demos with a "Reduce motion" toggle. When on, every element
 * inside stops (`**:animate-none`), mirroring the global
 * prefers-reduced-motion rule (utilities.css), which also applies here when
 * the OS setting is on.
 */
export function MotionPreview({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(false);

  return (
    <div
      data-motion={reduced ? 'reduced' : 'full'}
      className="data-[motion=reduced]:**:animate-none"
    >
      <button
        type="button"
        aria-pressed={reduced}
        onClick={() => setReduced((value) => !value)}
        className="border-line text-12 text-fg tracking-8 hover:border-line-strong aria-pressed:border-signal aria-pressed:text-signal min-h-11 border px-4 font-mono uppercase"
      >
        Reduce motion: {reduced ? 'on' : 'off'}
      </button>
      <div className="mt-6">{children}</div>
    </div>
  );
}
