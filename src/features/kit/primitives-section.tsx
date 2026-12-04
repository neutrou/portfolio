import { Logo, LogoMark } from '@/components/layout/logo';
import {
  ALL_CORNERS,
  type Corner,
  CornerBrackets,
  DIAGONAL_CORNERS,
} from '@/components/ui/corner-brackets';
import { Eyebrow } from '@/components/ui/eyebrow';
import { Highlight } from '@/components/ui/highlight';
import {
  ArrowDownIcon,
  ArrowRightIcon,
  DownloadIcon,
  ExternalLinkIcon,
} from '@/components/ui/icons';
import { Panel } from '@/components/ui/panel';
import { SectionHeader } from '@/components/ui/section-header';
import { Tag } from '@/components/ui/tag';
import { CornerBracketsPlayground } from './corner-brackets-playground';
import { KitCaption, KitGroup, KitSection } from './kit-section';

/** Corner-bracket combinations as they appear on the pages. */
const BRACKET_USES: {
  where: string;
  corners: readonly Corner[];
  color: 'accent' | 'signal';
  className: string;
  size: string;
}[] = [
  {
    where: 'Home hero',
    corners: ALL_CORNERS,
    color: 'accent',
    className: '[--corner:28px]',
    size: '28px (20px mobile)',
  },
  {
    where: 'ScanHud',
    corners: DIAGONAL_CORNERS,
    color: 'signal',
    className: '',
    size: '22px (18px mobile)',
  },
  {
    where: 'Toolkit panel',
    corners: DIAGONAL_CORNERS,
    color: 'accent',
    className: '',
    size: '22px (18px mobile)',
  },
  {
    where: 'Open to work card',
    corners: ['top-right'],
    color: 'signal',
    className: '',
    size: '22px (18px mobile)',
  },
  {
    where: 'Booked card',
    corners: ['top-right'],
    color: 'accent',
    className: '',
    size: '22px (18px mobile)',
  },
];

const ICONS = [
  { name: 'ArrowRightIcon', node: <ArrowRightIcon size={18} />, use: 'primary, tertiary' },
  { name: 'ArrowDownIcon', node: <ArrowDownIcon size={18} />, use: 'scroll to #contact' },
  { name: 'DownloadIcon', node: <DownloadIcon size={16} />, use: 'Download CV' },
  { name: 'ExternalLinkIcon', node: <ExternalLinkIcon size={14} />, use: 'project links' },
];

export function PrimitivesSection() {
  return (
    <KitSection
      id="primitives"
      title="Primitives"
      description="Small building blocks in components/ui (and the logo in components/layout). Sizes that change per page or breakpoint are passed through className."
    >
      <KitGroup title="Logo">
        <div className="flex flex-wrap items-center gap-12">
          <div>
            <Logo />
            <KitCaption name="<Logo />" detail="header, desktop: 36px mark + name" />
          </div>
          <div>
            <LogoMark className="size-8" />
            <KitCaption name="<LogoMark className='size-8' />" detail="header, mobile: 32px" />
          </div>
        </div>
      </KitGroup>

      <KitGroup title="Eyebrow">
        <ul className="flex flex-wrap gap-10">
          <li>
            <Eyebrow className="text-13">Selected work</Eyebrow>
            <KitCaption name="tone='signal'" detail="section labels" />
          </li>
          <li>
            <Eyebrow tone="subtle" className="text-13">
              Fullstack software engineer
            </Eyebrow>
            <KitCaption name="tone='subtle'" detail="hero kicker, contact labels" />
          </li>
          <li>
            <Eyebrow tone="signal-muted" className="text-12">
              Available
            </Eyebrow>
            <KitCaption name="tone='signal-muted'" detail="open to work card" />
          </li>
        </ul>
      </KitGroup>

      <KitGroup title="Section header">
        <section aria-labelledby="kit-section-header" className="flex flex-col gap-7">
          <SectionHeader
            index="02"
            label="How I work"
            title="One step at a time."
            titleId="kit-section-header"
          />
        </section>
        <KitCaption
          name="<SectionHeader />"
          detail="label + heading; the section sets the gap (28px here)"
        />
      </KitGroup>

      <KitGroup title="Panel & corner brackets">
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {BRACKET_USES.map(({ where, corners, color, className, size }) => (
            <li key={where}>
              <Panel tone={where === 'ScanHud' ? 'hud' : 'surface'} className="h-36">
                <CornerBrackets corners={corners} color={color} className={className} />
              </Panel>
              <KitCaption name={where} detail={`${color}, ${size}`} />
            </li>
          ))}
        </ul>
      </KitGroup>

      <KitGroup title="Tags">
        <div className="flex flex-wrap items-start gap-12">
          <div>
            <ul aria-label="Tech stack" className="flex flex-wrap gap-2">
              {['TypeScript', 'Next.js', 'PostgreSQL'].map((label) => (
                <Tag key={label} variant="stack" as="li">
                  {label}
                </Tag>
              ))}
            </ul>
            <KitCaption name="variant='stack'" detail="project technologies" />
          </div>
          <div>
            <div className="hatch border-line bg-surface-2 relative h-24 w-64 border">
              <Tag variant="category" className="absolute top-3.5 left-3.5">
                Web app
              </Tag>
            </div>
            <KitCaption name="variant='category'" detail="on the project screenshot" />
          </div>
        </div>
      </KitGroup>

      <KitGroup title="Highlight">
        <p className="text-fg-muted text-15 max-w-xl leading-[1.6]">
          <Highlight
            text="Everything from [[web apps]] to [[low-level]] work, like rewriting malloc."
            className="whitespace-nowrap"
          />
        </p>
        <KitCaption
          name="<Highlight text='… [[web apps]] …' />"
          detail="[[…]] markup from content, accent color; className per use (nowrap here)"
        />
      </KitGroup>

      <KitGroup title="Icons">
        <ul className="flex flex-wrap gap-10">
          {ICONS.map(({ name, node, use }) => (
            <li key={name}>
              <span className="border-line-subtle text-fg flex size-10 items-center justify-center border">
                {node}
              </span>
              <KitCaption name={name} detail={use} />
            </li>
          ))}
        </ul>
      </KitGroup>

      <KitGroup title="Try corner brackets">
        <CornerBracketsPlayground />
      </KitGroup>
    </KitSection>
  );
}
