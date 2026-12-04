import { Button, type ButtonForcedState, type ButtonVariant } from '@/components/ui/button';
import { ArrowRightIcon, DownloadIcon } from '@/components/ui/icons';
import { ButtonPlayground } from './button-playground';
import { KitCaption, KitGroup, KitSection } from './kit-section';

const ROWS: { variant: ButtonVariant; label: string; note: string }[] = [
  { variant: 'primary', label: "Let's talk", note: 'The main action. Yellow fill, cut corners.' },
  {
    variant: 'secondary',
    label: 'See my work',
    note: 'Supporting action. Cyan hexagon hugged by angled brackets.',
  },
  {
    variant: 'tertiary',
    label: 'Read more',
    note: 'Quiet links. Grey mono text, yellow underline on hover.',
  },
];

const STATES: { title: string; state?: ButtonForcedState; disabled?: boolean }[] = [
  { title: 'Default' },
  { title: 'Hover', state: 'hover' },
  { title: 'Active', state: 'active' },
  { title: 'Focus', state: 'focus' },
  { title: 'Disabled', disabled: true },
];

/** Board copy and icons: arrow 18px on primary, none on secondary, arrow 14px on tertiary. */
function Sample({ variant, label }: { variant: ButtonVariant; label: string }) {
  if (variant === 'primary') {
    return (
      <>
        {label}
        <ArrowRightIcon size={18} />
      </>
    );
  }
  if (variant === 'tertiary') {
    return (
      <>
        {label}
        <ArrowRightIcon size={14} />
      </>
    );
  }
  return label;
}

/** Size combinations used by the pages, set through the CSS variables. */
const PAGE_SIZES = [
  {
    where: 'Projects, About: primary at 52px',
    className: '[--btn-h:52px] [--btn-px:28px]',
    node: (
      <Button variant="primary" className="[--btn-h:52px] [--btn-px:28px]">
        Get in touch
        <ArrowRightIcon size={18} />
      </Button>
    ),
  },
  {
    where: 'Home hero: 56px CTA, 16px notch',
    className: '[--btn-px:32px] [--btn-fs:17px] [--notch:16px]',
    node: (
      <Button variant="primary" className="[--btn-fs:17px] [--btn-px:32px] [--notch:16px]">
        Let's talk
        <ArrowRightIcon size={20} />
      </Button>
    ),
  },
  {
    where: 'Home hero: secondary at 56px',
    className: 'btn-h-56 [--btn-px:38px] [--btn-fs:17px]',
    node: (
      <Button variant="secondary" className="btn-h-56 [--btn-fs:17px] [--btn-px:38px]">
        See my work
      </Button>
    ),
  },
  {
    where: 'About: download, with icon',
    className: 'defaults',
    node: (
      <Button variant="secondary">
        Download CV
        <DownloadIcon size={16} />
      </Button>
    ),
  },
];

export function ButtonSection() {
  return (
    <KitSection
      id="buttons"
      title="Buttons"
      description="components/ui/button.tsx. One primary per screen. The board's sizes are the defaults; pages override them with CSS variables (--btn-h, --btn-px, --btn-fs, --btn-gap, --notch). Secondary heights from the design use btn-h-52 / btn-h-56, which also pick the brackets drawn for that height."
    >
      <KitGroup title="States">
        {/* Kept at desktop width; scrolls sideways on small screens. */}
        <div className="overflow-x-auto">
          <div className="grid min-w-[1180px] grid-cols-5 items-center gap-x-6">
            {STATES.map(({ title }) => (
              <span key={title} className="eyebrow text-11 text-fg-subtle pb-4">
                {title}
              </span>
            ))}
            {ROWS.map(({ variant, label, note }) => (
              <div key={variant} className="contents">
                <p className="border-line-subtle col-span-5 flex items-baseline gap-4 border-t pt-6">
                  <span className="font-display text-20 font-bold uppercase">{variant}</span>
                  <span className="text-13 text-fg-muted">{note}</span>
                </p>
                {STATES.map(({ title, state, disabled }) => (
                  <div
                    key={title}
                    className="flex py-8"
                    data-testid={`button-${variant}-${title.toLowerCase()}`}
                  >
                    {disabled ? (
                      <Button variant={variant} disabled>
                        <Sample variant={variant} label={label} />
                      </Button>
                    ) : (
                      <Button variant={variant} {...(state ? { forceState: state } : {})}>
                        <Sample variant={variant} label={label} />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </KitGroup>

      <KitGroup title="Sizes used on pages">
        <ul className="flex flex-wrap items-end gap-10">
          {PAGE_SIZES.map(({ where, className, node }) => (
            <li key={where}>
              {node}
              <KitCaption name={className} detail={where} />
            </li>
          ))}
        </ul>
      </KitGroup>

      <KitGroup title="Try it">
        <ButtonPlayground />
      </KitGroup>
    </KitSection>
  );
}
