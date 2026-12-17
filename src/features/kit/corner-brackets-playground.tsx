'use client';

import { type CSSProperties, useState } from 'react';
import { ALL_CORNERS, type Corner, CornerBrackets } from '@/components/ui/corner-brackets';
import { Panel } from '@/components/ui/panel';

const SIZES = [18, 20, 22, 28] as const;

const FIELD = 'flex flex-col gap-1.5 font-mono text-12 text-fg-subtle uppercase tracking-8';
const INPUT =
  'min-h-11 border border-line bg-surface px-3 font-mono text-13 text-fg normal-case tracking-normal';

export function CornerBracketsPlayground() {
  const [corners, setCorners] = useState<Corner[]>(['top-left', 'bottom-right']);
  const [color, setColor] = useState<'accent' | 'signal'>('signal');
  const [size, setSize] = useState<(typeof SIZES)[number]>(22);

  const toggle = (corner: Corner, on: boolean) =>
    setCorners((current) => ALL_CORNERS.filter((c) => (c === corner ? on : current.includes(c))));

  const snippet = `<CornerBrackets corners={[${corners.map((c) => `'${c}'`).join(', ')}]} color="${color}"${size === 22 ? '' : ` className="[--corner:${size}px]"`} />`;

  return (
    <div className="border-line-subtle grid gap-8 border p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <form className="grid min-w-0 grid-cols-2 gap-4" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="col-span-2 flex min-w-0 flex-wrap gap-x-6 gap-y-3">
          <legend className={`${FIELD} mb-3`}>Corners</legend>
          {ALL_CORNERS.map((corner) => (
            <label key={corner} className="text-13 flex min-h-11 items-center gap-3 font-mono">
              <input
                type="checkbox"
                className="accent-signal size-4"
                checked={corners.includes(corner)}
                onChange={(event) => toggle(corner, event.target.checked)}
              />
              {corner}
            </label>
          ))}
        </fieldset>
        <label className={FIELD}>
          Color
          <select
            className={INPUT}
            value={color}
            onChange={(event) => setColor(event.target.value as 'accent' | 'signal')}
          >
            <option value="signal">signal</option>
            <option value="accent">accent</option>
          </select>
        </label>
        <label className={FIELD}>
          Size (--corner)
          <select
            className={INPUT}
            value={size}
            onChange={(event) => setSize(Number(event.target.value) as (typeof SIZES)[number])}
          >
            {SIZES.map((value) => (
              <option key={value} value={value}>
                {value}px{value === 22 ? ' (default)' : ''}
              </option>
            ))}
          </select>
        </label>
      </form>

      <div className="flex min-w-0 flex-col gap-6">
        <section aria-label="Corner brackets preview" className="bg-bg flex justify-center p-8">
          <Panel className="h-40 w-full max-w-md">
            <span style={{ '--corner': `${size}px` } as CSSProperties} className="contents">
              <CornerBrackets corners={corners} color={color} />
            </span>
          </Panel>
        </section>
        <pre className="border-line-subtle bg-surface text-12 text-fg-muted border p-4 font-mono break-words whitespace-pre-wrap">
          <code>{snippet}</code>
        </pre>
      </div>
    </div>
  );
}
