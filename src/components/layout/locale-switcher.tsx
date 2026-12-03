'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { CornerBrackets, DIAGONAL_CORNERS } from '@/components/ui/corner-brackets';
import { type Locale, localeNames } from '@/i18n/config';
import { localizedPath } from '@/i18n/localized-path';
import { cx } from '@/lib/cx';
import { rememberLocale, restoreHandoff, saveHandoff, takeHandoff } from './locale-handoff';

/*
 * Language switcher, at the end of the header nav (/design header boards).
 *   Desktop (md): a thin divider, then "FR / EN" links to the same page in
 *     each language. The current one is fg with aria-current="true".
 *   Mobile: a globe button opening a small menu of two menuitemradio links
 *     (WAI-ARIA menu button: arrows move, Escape / outside click / Tab close,
 *     focus returns to the button).
 * A switch is a client-side navigation that keeps the path, query and hash,
 * saves the choice in the NEXT_LOCALE cookie and hands scroll and focus over
 * to the new page (locale-handoff.ts).
 */

/** As designed: FR first. */
const ORDER: readonly Locale[] = ['fr', 'en'];

type LocaleSwitcherProps = {
  locale: Locale;
  labels: {
    /** Names the link group and the menu ("Language"). */
    label: string;
    /** The globe button ("Language: English"). */
    button: string;
  };
  /** Which layout to render. The header uses both, split at md; the kit shows each. */
  variant?: 'responsive' | 'desktop' | 'mobile';
  /** Prefix of the focus keys, unique per switcher on a page. */
  scope?: string;
};

/** The menu's items, in order. */
const menuItems = (menu: HTMLElement | null) => [
  ...(menu?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []),
];

const isModifiedClick = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;

export function LocaleSwitcher({
  locale,
  labels,
  variant = 'responsive',
  scope = 'header',
}: LocaleSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const hrefFor = (target: Locale) => localizedPath(pathname, target) as Route;

  // The page we just switched to: put scroll and focus back. Once per page.
  useEffect(() => {
    const handoff = takeHandoff(locale);
    if (handoff) restoreHandoff(handoff);
  }, [locale]);

  /** Follows a language link; `focusKey` is the control that gets focus back. */
  const switchTo = useCallback(
    (target: Locale, focusKey: string, event: MouseEvent<HTMLAnchorElement>) => {
      if (target === locale) {
        event.preventDefault();
        return;
      }
      const url = `${localizedPath(pathname, target)}${window.location.search}${window.location.hash}`;
      rememberLocale(target);
      if (isModifiedClick(event)) {
        // New tab or window: let the browser open the full URL, no hand-off.
        event.currentTarget.href = url;
        return;
      }
      event.preventDefault();
      const hadFocus = event.currentTarget
        .closest('[data-locale-switcher]')
        ?.contains(document.activeElement);
      saveHandoff(target, hadFocus ? focusKey : undefined);
      router.push(url as Route, { scroll: false });
    },
    [locale, pathname, router],
  );

  const showDesktop = variant !== 'mobile';
  const showMobile = variant !== 'desktop';
  const responsive = variant === 'responsive';

  return (
    <>
      {showDesktop && (
        <>
          <span
            aria-hidden="true"
            className={cx('h-4 w-px flex-none bg-line', responsive ? 'hidden md:block' : 'block')}
          />
          {/* biome-ignore lint/a11y/useSemanticElements: the board's markup; a <fieldset> brings UA layout quirks (min-inline-size, legend slot) the design doesn't have */}
          <div
            role="group"
            aria-label={labels.label}
            data-locale-switcher=""
            className={cx(
              'items-center gap-1 font-mono text-13 uppercase tracking-8',
              responsive ? 'hidden md:flex' : 'flex',
            )}
          >
            {ORDER.map((target, index) => (
              <DesktopLink
                key={target}
                target={target}
                current={target === locale}
                href={hrefFor(target)}
                focusKey={`${scope}:${target}`}
                separator={index > 0}
                onSwitch={switchTo}
              />
            ))}
          </div>
        </>
      )}
      {showMobile && (
        <GlobeMenu
          locale={locale}
          labels={labels}
          hrefFor={hrefFor}
          focusKey={`${scope}:globe`}
          className={responsive ? 'md:hidden' : undefined}
          onSwitch={switchTo}
        />
      )}
    </>
  );
}

type SwitchHandler = (
  target: Locale,
  focusKey: string,
  event: MouseEvent<HTMLAnchorElement>,
) => void;

function DesktopLink({
  target,
  current,
  href,
  focusKey,
  separator,
  onSwitch,
}: {
  target: Locale;
  current: boolean;
  href: Route;
  focusKey: string;
  separator: boolean;
  onSwitch: SwitchHandler;
}) {
  return (
    <>
      {separator && (
        <span aria-hidden="true" className="text-line">
          /
        </span>
      )}
      <Link
        href={href}
        scroll={false}
        lang={target}
        hrefLang={target}
        // Starts with the visible text ("FR Français"), so "click FR" works by voice (WCAG 2.5.3).
        aria-label={`${target.toUpperCase()} ${localeNames[target]}`}
        {...(current && { 'aria-current': 'true' as const })}
        data-locale-focus={focusKey}
        onClick={(event) => onSwitch(target, focusKey, event)}
        className={cx(
          'inline-flex min-h-11 items-center px-1 transition-[color] duration-150 ease-[ease]',
          current ? 'text-fg hover:text-fg' : 'text-fg-subtle hover:text-fg focus-visible:text-fg',
        )}
      >
        {target.toUpperCase()}
      </Link>
    </>
  );
}

function GlobeMenu({
  locale,
  labels,
  hrefFor,
  focusKey,
  className,
  onSwitch,
}: {
  locale: Locale;
  labels: LocaleSwitcherProps['labels'];
  hrefFor: (target: Locale) => Route;
  focusKey: string;
  className?: string | undefined;
  onSwitch: SwitchHandler;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  /** Which item to focus once the menu has rendered open. */
  const pendingFocus = useRef<'checked' | 'last' | null>(null);

  const openMenu = (focus: 'checked' | 'last') => {
    pendingFocus.current = focus;
    setOpen(true);
  };

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open || !pendingFocus.current) return;
    const all = menuItems(menuRef.current);
    const target =
      pendingFocus.current === 'last'
        ? all.at(-1)
        : (all.find((item) => item.getAttribute('aria-checked') === 'true') ?? all[0]);
    pendingFocus.current = null;
    target?.focus();
  }, [open]);

  // A press anywhere outside closes the menu; focus goes where the press puts it.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, close]);

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(event.key === 'ArrowUp' ? 'last' : 'checked');
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const all = menuItems(menuRef.current);
    const index = all.indexOf(document.activeElement as HTMLElement);
    const move = (to: number) => {
      event.preventDefault();
      all.at(to % all.length)?.focus();
    };
    switch (event.key) {
      case 'ArrowDown':
        return move(index + 1);
      case 'ArrowUp':
        return move(index - 1 + all.length);
      case 'Home':
        return move(0);
      case 'End':
        return move(all.length - 1);
      case 'Escape':
        event.preventDefault();
        return close(true);
      case 'Tab':
        // Focus moves on naturally; the menu doesn't stay open behind it.
        return close(false);
      case ' ':
        // Space selects a menu item, like Enter does for the link.
        event.preventDefault();
        (document.activeElement as HTMLElement | null)?.click();
        return;
      default:
        return;
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={labels.button}
        data-locale-focus={focusKey}
        onClick={() => (open ? close(false) : openMenu('checked'))}
        onKeyDown={onButtonKeyDown}
        className={cx(
          'inline-flex min-h-12 min-w-11 cursor-pointer items-center justify-center gap-1.5 px-1.5',
          'font-mono text-11 text-fg-subtle tracking-8 hover:text-fg',
          className,
        )}
      >
        <GlobeIcon />
      </button>
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-label={labels.label}
        hidden={!open}
        data-locale-switcher=""
        onKeyDown={onMenuKeyDown}
        className={cx(
          // content-box, as on the boards: 180px of content + padding + border = 194px wide.
          'absolute top-[calc(100%+8px)] right-4 z-60 box-content flex min-w-[180px] flex-col',
          'border border-line bg-surface p-1.5 shadow-menu',
          className,
        )}
      >
        <CornerBrackets
          corners={DIAGONAL_CORNERS}
          color="signal"
          weight={2}
          className="[--corner:14px]"
        />
        {ORDER.map((target) => {
          const checked = target === locale;
          return (
            <Link
              key={target}
              href={hrefFor(target)}
              scroll={false}
              role="menuitemradio"
              aria-checked={checked}
              tabIndex={-1}
              lang={target}
              hrefLang={target}
              onClick={(event) => {
                if (checked) {
                  event.preventDefault();
                  close(true);
                  return;
                }
                onSwitch(target, focusKey, event);
              }}
              className={cx(
                'flex min-h-12 items-center justify-between px-3 text-15 no-underline',
                'hover:bg-fg/6 hover:text-fg',
                checked ? 'bg-signal/8 text-fg' : 'text-fg-muted',
              )}
            >
              {localeNames[target]}
              {checked ? (
                <CheckIcon />
              ) : (
                <span aria-hidden="true" className="text-11 text-fg-subtle tracking-8 font-mono">
                  {target.toUpperCase()}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </>
  );
}

/** Line globe from the mobile header boards: circle, equator, two meridians. */
function GlobeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.25"
      strokeLinecap="square"
      aria-hidden="true"
      className="stroke-signal"
    >
      <path d="M5 12l5 5L19 7" />
    </svg>
  );
}
