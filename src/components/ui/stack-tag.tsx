import type { ReactNode } from 'react';

export function StackTag({ children }: { children: ReactNode }) {
  return (
    <li className="border-line text-12 text-fg-muted border px-2.5 py-1 font-mono">{children}</li>
  );
}
