// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vitest';
import { compileGlobals, selectorFor } from '../../test/compile-tailwind';

/** Collapses whitespace so assertions don't depend on Tailwind's formatting. */
const flat = (css: string) => css.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')');

let build: (candidates: string[]) => string;
beforeAll(async () => {
  build = await compileGlobals();
});

/** The CSS of one utility class, flattened. */
function ruleFor(candidate: string): string {
  const css = flat(build([candidate]));
  const start = css.indexOf(`${selectorFor(candidate)} {`);
  expect(start, `${candidate} compiles`).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf(' } }', start) + 4);
}

describe('secondary button heights', () => {
  it.each([
    [52, 56],
    [56, 52],
  ])('btn-h-%i sets the height and shows its own bracket drawing', (shown, hidden) => {
    const css = flat(build([`btn-h-${shown}`]));
    const selector = selectorFor(`btn-h-${shown}`);
    expect(css).toContain(`${selector} { --btn-h: ${shown}px;`);
    expect(css).toMatch(new RegExp(`\\[data-bracket="${shown}"\\] \\{ display: block; \\}`));
    expect(css).toMatch(new RegExp(`\\[data-bracket="${hidden}"\\] \\{ display: none; \\}`));
  });

  it('switches per breakpoint (md:btn-h-52 after btn-h-56)', () => {
    const css = flat(build(['btn-h-56', 'md:btn-h-52']));
    expect(css.indexOf('@media (width >= 48rem)')).toBeGreaterThan(css.indexOf('--btn-h: 56px'));
  });
});

describe('shape utilities (Buttons board)', () => {
  it.each([14, 16])('clip-notch-%i cuts the top-right and bottom-left corners', (size) => {
    const rule = ruleFor(`clip-notch-${size}`);
    expect(rule).toContain(`--notch: calc(${size} * 1px)`);
    expect(rule).toContain(
      'clip-path: polygon(0 0, calc(100% - var(--notch)) 0, 100% var(--notch), 100% 100%, var(--notch) 100%, 0 calc(100% - var(--notch)))',
    );
  });

  it('clip-notch reads --notch, 14px by default (components expose it as a variable)', () => {
    expect(ruleFor('clip-notch')).toContain(
      'clip-path: polygon(0 0, calc(100% - var(--notch, 14px)) 0, 100% var(--notch, 14px), 100% 100%, var(--notch, 14px) 100%, 0 calc(100% - var(--notch, 14px)))',
    );
  });

  it('clip-hex is the secondary button hexagon', () => {
    expect(ruleFor('clip-hex')).toContain(
      'clip-path: polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)',
    );
  });
});

describe('pattern utilities', () => {
  it('grid-bg: 7% fg-subtle lines (as an 8-bit alpha, like the boards), 40px cells, 48px from md up', () => {
    const rule = ruleFor('grid-bg');
    const line = 'rgb(from var(--color-fg-subtle) r g b / calc(18 / 255))';
    expect(rule).toContain(
      `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
    );
    expect(rule).toContain('background-size: var(--grid-cell-mobile) var(--grid-cell-mobile);');
    expect(rule).toMatch(
      /@media \(width >= 48rem\) \{ background-size: var\(--grid-cell\) var\(--grid-cell\);/,
    );
  });

  it('hatch: 135deg, 2px fg-subtle stripes at 6% (as an 8-bit alpha, like the boards) every 14px', () => {
    expect(ruleFor('hatch')).toContain(
      'repeating-linear-gradient(135deg, rgb(from var(--color-fg-subtle) r g b / calc(15 / 255)) 0 2px, transparent 2px 14px)',
    );
  });
});

describe('text utilities', () => {
  it('eyebrow: mono, uppercase, 0.1em tracking (size and color set separately)', () => {
    const rule = ruleFor('eyebrow');
    expect(rule).toContain('font-family: var(--font-jetbrains-mono);');
    expect(rule).toContain('text-transform: uppercase;');
    expect(rule).toContain('letter-spacing: var(--tracking-10);');
    expect(rule).not.toContain('font-size');
    expect(rule).not.toContain('color:');
  });
});

describe('global rules', () => {
  it('has the focus ring and the reduced-motion kill switch', () => {
    const css = flat(build([]));
    expect(css).toContain(
      ':where(a, button, [tabindex]:not(main)):focus-visible { outline: 2px solid var(--color-signal); outline-offset: 4px; }',
    );
    expect(css).toContain(
      '@media (prefers-reduced-motion: reduce) { [class*="animate-"] { animation: none !important; } }',
    );
  });

  it('emits each spin keyframe once (no clash with Tailwind built-ins)', () => {
    const css = build(['animate-spin-5', 'animate-spin-reverse-12']);
    expect(css.match(/@keyframes spin-forward\b/g)).toHaveLength(1);
    expect(css.match(/@keyframes spin-reverse\b/g)).toHaveLength(1);
    expect(css).not.toMatch(/@keyframes spin\b(?!-)/);
  });
});

describe('Projects list utilities', () => {
  it('fit: wider than 1040px and taller than 620px', () => {
    const css = flat(build(['fit:h-screen']));
    expect(css).toContain('@media (width > 1040px) and (height > 620px)');
  });

  it('scrollbar-thin-line: thin, line-colored', () => {
    const rule = ruleFor('scrollbar-thin-line');
    expect(rule).toContain('scrollbar-width: thin;');
    expect(rule).toContain('scrollbar-color: var(--color-line) transparent;');
  });

  it('fade-bottom-48: the last 48px fade out', () => {
    expect(ruleFor('fade-bottom-48')).toContain(
      'mask-image: linear-gradient(to bottom, var(--color-bg) calc(100% - 48px), transparent);',
    );
  });
});
