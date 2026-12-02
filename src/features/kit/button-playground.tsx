'use client';

import { type CSSProperties, type ReactNode, useState } from 'react';
import { Button, type ButtonVariant } from '@/components/ui/button';
import { ArrowDownIcon, ArrowRightIcon, DownloadIcon } from '@/components/ui/icons';

type IconChoice = 'none' | 'arrow-right' | 'arrow-down' | 'download';

const ICONS: Record<
  Exclude<IconChoice, 'none'>,
  { name: string; render: (size: number) => ReactNode }
> = {
  'arrow-right': { name: 'ArrowRightIcon', render: (size) => <ArrowRightIcon size={size} /> },
  'arrow-down': { name: 'ArrowDownIcon', render: (size) => <ArrowDownIcon size={size} /> },
  download: { name: 'DownloadIcon', render: (size) => <DownloadIcon size={size} /> },
};

/** The CSS variables a page can set, with the board default per variant. */
const SIZE_VARS = [
  { name: '--btn-h', label: 'Height', defaults: { primary: 56, secondary: 52, tertiary: 44 } },
  { name: '--btn-px', label: 'Padding x', defaults: { primary: 26, secondary: 36, tertiary: 4 } },
  { name: '--btn-fs', label: 'Font size', defaults: { primary: 16, secondary: 16, tertiary: 13 } },
  { name: '--btn-gap', label: 'Icon gap', defaults: { primary: 12, secondary: 10, tertiary: 8 } },
  { name: '--notch', label: 'Notch', defaults: { primary: 14, secondary: null, tertiary: null } },
] as const;

type SizeVar = (typeof SIZE_VARS)[number]['name'];

const FIELD = 'flex flex-col gap-1.5 font-mono text-12 text-fg-subtle uppercase tracking-8';
const INPUT =
  'min-h-11 border border-line bg-surface px-3 font-mono text-13 text-fg normal-case tracking-normal';

export function ButtonPlayground() {
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [label, setLabel] = useState("Let's talk");
  const [element, setElement] = useState<'button' | 'link'>('button');
  const [disabled, setDisabled] = useState(false);
  const [icon, setIcon] = useState<IconChoice>('arrow-right');
  const [iconSize, setIconSize] = useState(18);
  const [sizes, setSizes] = useState<Partial<Record<SizeVar, string>>>({});

  const activeVars = SIZE_VARS.filter((v) => v.defaults[variant] !== null);
  const style = Object.fromEntries(
    activeVars.flatMap(({ name }) => (sizes[name] ? [[name, `${sizes[name]}px`]] : [])),
  ) as CSSProperties;
  const className = activeVars
    .flatMap(({ name }) => (sizes[name] ? [`[${name}:${sizes[name]}px]`] : []))
    .join(' ');

  const children = (
    <>
      {label}
      {icon === 'none' ? null : ICONS[icon].render(iconSize)}
    </>
  );
  const isLink = element === 'link';

  const snippet = [
    `<Button variant="${variant}"`,
    isLink ? ' href="/…"' : '',
    !isLink && disabled ? ' disabled' : '',
    className ? ` className="${className}"` : '',
    `>\n  ${label}`,
    icon === 'none' ? '' : `\n  <${ICONS[icon].name} size={${iconSize}} />`,
    '\n</Button>',
  ].join('');

  return (
    <div className="border-line-subtle grid gap-8 border p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <form className="grid min-w-0 grid-cols-2 gap-4" onSubmit={(event) => event.preventDefault()}>
        <label className={FIELD}>
          Variant
          <select
            className={INPUT}
            value={variant}
            onChange={(event) => setVariant(event.target.value as ButtonVariant)}
          >
            <option value="primary">primary</option>
            <option value="secondary">secondary</option>
            <option value="tertiary">tertiary</option>
          </select>
        </label>
        <label className={FIELD}>
          Element
          <select
            className={INPUT}
            value={element}
            onChange={(event) => setElement(event.target.value as 'button' | 'link')}
          >
            <option value="button">button</option>
            <option value="link">link (href)</option>
          </select>
        </label>
        <label className={`${FIELD} col-span-2`}>
          Label
          <input
            className={INPUT}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
        </label>
        <label className={FIELD}>
          Icon
          <select
            className={INPUT}
            value={icon}
            onChange={(event) => setIcon(event.target.value as IconChoice)}
          >
            <option value="none">none</option>
            <option value="arrow-right">arrow right</option>
            <option value="arrow-down">arrow down</option>
            <option value="download">download</option>
          </select>
        </label>
        <label className={FIELD}>
          Icon size (px)
          <input
            className={INPUT}
            type="number"
            min={8}
            max={32}
            value={iconSize}
            onChange={(event) => setIconSize(Number(event.target.value) || 18)}
          />
        </label>
        {activeVars.map(({ name, label: fieldLabel, defaults }) => (
          <label key={name} className={FIELD}>
            {fieldLabel} ({name})
            <input
              className={INPUT}
              type="number"
              min={0}
              placeholder={`${defaults[variant]} (default)`}
              value={sizes[name] ?? ''}
              onChange={(event) =>
                setSizes((current) => ({ ...current, [name]: event.target.value }))
              }
            />
          </label>
        ))}
        <label className={`${FIELD} col-span-2 flex-row items-center gap-3`}>
          <input
            type="checkbox"
            className="accent-signal size-4"
            checked={disabled}
            disabled={isLink}
            onChange={(event) => setDisabled(event.target.checked)}
          />
          Disabled (button only)
        </label>
      </form>

      <div className="flex min-w-0 flex-col gap-6">
        <section
          aria-label="Preview"
          className="border-line-subtle bg-hud flex min-h-40 items-center justify-center border p-8"
        >
          {isLink ? (
            <Button variant={variant} href="#buttons" style={style}>
              {children}
            </Button>
          ) : (
            <Button variant={variant} disabled={disabled} style={style}>
              {children}
            </Button>
          )}
        </section>
        <pre className="border-line-subtle bg-surface text-12 text-fg-muted border p-4 font-mono break-words whitespace-pre-wrap">
          <code>{snippet}</code>
        </pre>
      </div>
    </div>
  );
}
