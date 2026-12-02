import { cx } from '@/lib/cx';
import { luxembourgUtcOffset } from '@/lib/utc-offset';
import { CornerBrackets, DIAGONAL_CORNERS } from './corner-brackets';
import { Panel } from './panel';
import { UtcOffset } from './utc-offset';

/*
 * The decorative "scanner" on the About page: rotating rings and polygons in a
 * dark panel, with corner labels. CSS-keyframe version from About (/design);
 * every moving part uses an animate-* token, so all of it stops under
 * prefers-reduced-motion (utilities.css). Entirely aria-hidden.
 *
 * Mobile: labels 10px at 12/14px from the edges, 18px brackets, the drawing 82%
 * wide in the middle. From md: labels 11px at 16/20px, 22px brackets, the
 * drawing inset 44px × 24px. The panel's own size (square on mobile, ≥ 420px
 * tall on desktop) comes from the page through className.
 */

type ScanHudProps = {
  topLeft?: string;
  topRight?: string;
  bottomLeft?: string;
  className?: string;
};

const LABEL = 'absolute font-mono text-10 tracking-10 md:text-11';

/** Every rotating group turns around the drawing's centre (200, 200). */
const ROT = '[transform-box:view-box] origin-[200px_200px]';

export function ScanHud({
  topLeft = 'SCAN · 01',
  topRight = 'LIVE',
  bottomLeft = 'MODE · BUILD',
  className,
}: ScanHudProps) {
  return (
    <Panel
      tone="hud"
      aria-hidden="true"
      className={cx('flex items-center justify-center overflow-hidden', className)}
    >
      <CornerBrackets
        corners={DIAGONAL_CORNERS}
        color="signal"
        className="[--corner:18px] md:[--corner:22px]"
      />
      <span className={cx(LABEL, 'top-3 left-3.5 text-signal-muted md:top-4 md:left-5')}>
        {topLeft}
      </span>
      <span className={cx(LABEL, 'top-3 right-3.5 text-accent md:top-4 md:right-5')}>
        <span className="animate-blink">●</span> {topRight}
      </span>
      <span className={cx(LABEL, 'bottom-3 left-3.5 text-signal-muted md:bottom-4 md:left-5')}>
        {bottomLeft}
      </span>
      <span className={cx(LABEL, 'right-3.5 bottom-3 text-signal-muted md:right-5 md:bottom-4')}>
        <UtcOffset initial={luxembourgUtcOffset(new Date())} />
      </span>

      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        className="block h-auto w-[82%] md:absolute md:inset-x-6 md:inset-y-11 md:h-[calc(100%-88px)] md:w-[calc(100%-48px)]"
      >
        <g className={cx(ROT, 'animate-spin-60')}>
          <circle
            cx="200"
            cy="200"
            r="190"
            fill="none"
            className="stroke-signal"
            strokeOpacity=".35"
            strokeWidth="2"
            strokeDasharray="1 7"
          />
        </g>
        <polygon
          points="370,200 285,52.78 115,52.78 30,200 115,347.22 285,347.22"
          fill="none"
          className="stroke-signal"
          strokeOpacity=".25"
          strokeWidth="1"
        />
        <g className={cx(ROT, 'animate-spin-40')}>
          <polygon
            points="370,200 285,52.78 115,52.78 30,200 115,347.22 285,347.22"
            fill="none"
            className="stroke-signal"
            strokeWidth="6"
            strokeDasharray="2 14"
            strokeOpacity=".55"
          />
        </g>
        <g className={cx(ROT, 'animate-spin-10')}>
          <rect
            x="194"
            y="4"
            width="12"
            height="12"
            className="fill-accent"
            transform="rotate(45 200 10)"
          />
          <circle cx="200" cy="390" r="4" className="fill-signal" />
        </g>
        <g className={cx(ROT, 'animate-spin-reverse-16')}>
          <circle cx="370" cy="200" r="3" className="fill-signal" />
          <circle cx="30" cy="200" r="3" className="fill-signal" />
        </g>
        <g className={cx(ROT, 'animate-spin-reverse-30')}>
          <polygon
            points="352,200 200,48 48,200 200,352"
            fill="none"
            className="stroke-signal"
            strokeOpacity=".5"
            strokeWidth="1.5"
            strokeDasharray="10 6"
          />
        </g>
        <g className={cx(ROT, 'animate-spin-reverse-24')}>
          <polygon
            points="330,200 265,87.42 135,87.42 70,200 135,312.58 265,312.58"
            fill="none"
            className="stroke-signal"
            strokeWidth="2"
            strokeDasharray="60 22"
          />
        </g>
        <g className={cx(ROT, 'animate-spin-5')}>
          <polygon
            points="200,62 319.5,269 80.5,269"
            fill="none"
            className="stroke-accent"
            strokeOpacity=".8"
            strokeWidth="1.5"
          />
          <circle cx="200" cy="62" r="4" className="fill-accent" />
        </g>
        <g className={cx(ROT, 'animate-spin-30')}>
          <polygon
            points="290,200 245,122.06 155,122.06 110,200 155,277.94 245,277.94"
            fill="none"
            className="stroke-accent"
            strokeWidth="2"
            strokeDasharray="40 14 4 14"
          />
        </g>
        <g className={cx(ROT, 'animate-spin-reverse-12 stroke-signal')} fill="none" strokeWidth="3">
          <path d="M200,140 A60,60 0 0,1 252,170" />
          <path d="M200,260 A60,60 0 0,1 148,230" />
        </g>
        <g className={cx(ROT, 'animate-spin-8')}>
          <rect
            x="180"
            y="180"
            width="40"
            height="40"
            fill="none"
            className="stroke-signal"
            strokeWidth="1.5"
          />
        </g>
        <g className={cx(ROT, 'animate-hud-pulse')}>
          <polygon
            points="226,200 200,174 174,200 200,226"
            className="fill-accent stroke-accent"
            fillOpacity=".14"
            strokeWidth="2"
          />
        </g>
        <circle cx="200" cy="200" r="3" className="fill-accent" />
      </svg>
    </Panel>
  );
}
