import type { Locale } from '@/i18n/config';
import { cx } from '@/lib/cx';
import { AvailabilitySection } from './availability-section';
import { ButtonSection } from './button-section';
import { KitCaption, KitGroup, KitSection } from './kit-section';
import { animations, colorGroups, fontFamilies, textSizes, trackings } from './kit-tokens';
import { LocaleSwitcherSection } from './locale-switcher-section';
import { MotionPreview } from './motion-preview';
import { PrimitivesSection } from './primitives-section';
import { ProjectCardSection } from './project-card-section';
import { ScanHudSection } from './scan-hud-section';

const SECTIONS = [
  { id: 'colors', title: 'Colors' },
  { id: 'typography', title: 'Typography' },
  { id: 'layout', title: 'Layout' },
  { id: 'utilities', title: 'Shapes & utilities' },
  { id: 'motion', title: 'Motion' },
  { id: 'buttons', title: 'Buttons' },
  { id: 'primitives', title: 'Primitives' },
  { id: 'scan-hud', title: 'ScanHud' },
  { id: 'locale-switcher', title: 'Language switcher' },
  { id: 'availability', title: 'Availability' },
  { id: 'project-card', title: 'Project card' },
] as const;

/** Exercises every glyph family the site needs, French included. */
const SAMPLE = 'Victor Algranti · Àéèêç œ 0123';

export function KitPage({ locale }: { locale: Locale }) {
  return (
    <main id="main" tabIndex={-1} className="max-w-page mx-auto w-full px-6 py-16">
      <header>
        <p className="eyebrow text-13 text-signal">Dev only · 404 in production</p>
        <h1 className="font-display text-48 mt-3 font-bold uppercase">Kit</h1>
        <p className="text-16 text-fg-muted mt-3 max-w-[72ch]">
          Design tokens, utilities and components, rendered from the real styles. Available in
          development and on the dev preview; not indexed.
        </p>
        <nav aria-label="Kit sections" className="mt-8">
          <ul className="text-13 tracking-8 flex flex-wrap gap-x-6 gap-y-2 font-mono uppercase">
            {SECTIONS.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <ColorsSection />
      <TypographySection />
      <LayoutSection />
      <UtilitiesSection />
      <MotionSection />
      <ButtonSection />
      <PrimitivesSection />
      <ScanHudSection />
      <LocaleSwitcherSection locale={locale} />
      <AvailabilitySection locale={locale} />
      <ProjectCardSection locale={locale} />
    </main>
  );
}

function ColorsSection() {
  return (
    <KitSection
      id="colors"
      title="Colors"
      description="Every color token. Use them as utilities (bg-, text-, border-…), with alpha modifiers for transparency (bg-signal/8)."
    >
      {colorGroups.map((group) => (
        <KitGroup key={group.title} title={group.title}>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {group.swatches.map(({ token, className, hex }) => (
              <li key={token} className="border-line-subtle bg-surface border">
                <div className={cx('h-20 border-line-subtle border-b', className)} />
                <div className="text-12 p-3 font-mono">
                  <p className="text-fg">{token}</p>
                  <p className="text-fg-subtle">{hex}</p>
                </div>
              </li>
            ))}
          </ul>
        </KitGroup>
      ))}
    </KitSection>
  );
}

function TypographySection() {
  return (
    <KitSection
      id="typography"
      title="Typography"
      description="Families and the weights loaded for them, the font-size scale (text-<px>) and letter spacing (tracking-<hundredths of an em>). Line heights are set per element (leading-[…])."
    >
      <KitGroup title="Families">
        <ul className="flex flex-col gap-6">
          {fontFamilies.map((family) => (
            <li key={family.name}>
              {family.weights.map((weight) => (
                <p key={weight.label} className={cx(family.className, weight.className, 'text-28')}>
                  {SAMPLE}
                </p>
              ))}
              <KitCaption
                name={family.className}
                detail={`${family.name} ${family.weights.map((w) => w.label).join(' / ')} · ${family.role}`}
              />
            </li>
          ))}
        </ul>
      </KitGroup>

      <KitGroup title="Font sizes">
        <ul className="flex flex-col gap-4">
          {textSizes.map(({ className, px }) => (
            <li key={className} className="flex items-baseline gap-6">
              <span className="text-12 text-fg-subtle w-20 shrink-0 font-mono">{px}px</span>
              <span className={cx(className, 'truncate')}>{SAMPLE}</span>
            </li>
          ))}
        </ul>
      </KitGroup>

      <KitGroup title="Letter spacing">
        <ul className="flex flex-col gap-4">
          {trackings.map(({ className, value }) => (
            <li key={className} className="flex items-baseline gap-6">
              <span className="text-12 text-fg-subtle w-32 shrink-0 font-mono">{className}</span>
              <span className={cx(className, 'font-mono text-13 uppercase')}>
                Selected work · {value}
              </span>
            </li>
          ))}
        </ul>
      </KitGroup>
    </KitSection>
  );
}

function LayoutSection() {
  return (
    <KitSection id="layout" title="Layout">
      <KitGroup title="Container">
        <div className="max-w-page border-signal text-12 text-signal border border-dashed px-4 py-3 font-mono">
          max-w-page · 1280px
        </div>
      </KitGroup>
      <KitGroup title="Grid background">
        <div className="grid-bg border-line-subtle h-48 border" />
        <KitCaption name="grid-bg" detail="40px cells, 48px from md (768px)" />
      </KitGroup>
    </KitSection>
  );
}

function UtilitiesSection() {
  return (
    <KitSection id="utilities" title="Shapes & utilities">
      <KitGroup title="Shapes">
        <ul className="flex flex-wrap gap-10">
          <li>
            <div className="clip-notch-14 bg-accent h-[52px] w-56" />
            <KitCaption name="clip-notch-14" detail="primary button" />
          </li>
          <li>
            <div className="clip-notch-16 bg-accent h-14 w-56" />
            <KitCaption name="clip-notch-16" detail="56px CTA" />
          </li>
          <li>
            <div className="clip-hex bg-signal h-[52px] w-56" />
            <KitCaption name="clip-hex" detail="secondary button" />
          </li>
        </ul>
      </KitGroup>
      <KitGroup title="Patterns">
        <div className="hatch bg-surface-2 h-48" />
        <KitCaption name="hatch" detail="screenshot placeholder" />
      </KitGroup>
      <KitGroup title="Text">
        <p className="eyebrow text-13 text-signal">01 · Who I am</p>
        <KitCaption name="eyebrow" detail="mono, caps, 0.1em; add size and color" />
      </KitGroup>
      <KitGroup title="Links & focus">
        <div className="flex flex-wrap items-center gap-8">
          <a href="#utilities">A link: hover me</a>
          <button
            type="button"
            className="border-line text-12 min-h-11 border px-4 font-mono uppercase"
          >
            Focus me with Tab
          </button>
        </div>
        <KitCaption name="base styles" detail="links fg → accent on hover; 2px signal focus ring" />
      </KitGroup>
    </KitSection>
  );
}

function MotionSection() {
  return (
    <KitSection
      id="motion"
      title="Motion"
      description="Every animation token. All of them stop when the OS asks for reduced motion; the toggle previews that here."
    >
      <MotionPreview>
        <ul className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:grid-cols-7">
          {animations.map(({ className, value, shape }) => (
            <li key={className}>
              <div className="flex size-16 items-center justify-center">
                {shape === 'dot' ? (
                  <span
                    data-testid={className}
                    className={cx('size-2.5 rounded-full bg-signal', className)}
                  />
                ) : null}
                {shape === 'square' ? (
                  <span
                    data-testid={className}
                    className={cx('size-10 border border-signal', className)}
                  />
                ) : null}
                {shape === 'glyph' ? (
                  <span
                    data-testid={className}
                    className={cx('font-mono text-16 text-accent', className)}
                  >
                    ●
                  </span>
                ) : null}
              </div>
              <KitCaption name={className.replace('animate-', '')} detail={value} />
            </li>
          ))}
        </ul>
      </MotionPreview>
    </KitSection>
  );
}
