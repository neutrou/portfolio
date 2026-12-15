import type { CSSProperties } from 'react';
import { splitHighlights } from '@/components/ui/highlight';
import { site } from '@/config/site';
import type { Availability } from '@/content/schemas/availability';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { colors } from '@/styles/tokens';
import type { FontMetrics } from './font-metrics';

/*
 * Drawn by next/og (Satori), not a browser: every box is border-box, a box with
 * several children must be flex, and each text run is a box of its own, so
 * text wraps only between runs.
 */

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

const withAlpha = (hex: string, opacity: number) =>
  hex +
  Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0');

const TONE = { open: colors.signal, booked: colors.accent } as const;

type Run = { start: number; text: string; color: string };
type Word = { start: number; runs: Run[] };

/* Split on spaces; a `[[highlight]]` in the accent color, possibly mid-word ("[[project]]."). */
function toWords(text: string, color: string) {
  const words: Word[] = [];
  let continuesWord = false;
  for (const part of splitHighlights(text)) {
    let start = part.start;
    for (const [index, token] of part.text.split(' ').entries()) {
      if (index > 0) continuesWord = false;
      if (token) {
        const run = { start, text: token, color: part.highlight ? colors.accent : color };
        const word = words.at(-1);
        if (continuesWord && word) word.runs.push(run);
        else words.push({ start, runs: [run] });
        continuesWord = true;
      }
      start += token.length + 1;
    }
  }
  return words;
}

function kerningWithin(text: string, metrics: FontMetrics) {
  let total = 0;
  let previous: string | undefined;
  for (const char of text) {
    if (previous !== undefined) total += metrics.kerning(previous, char);
    previous = char;
  }
  return total;
}

type KernedTextProps = {
  text: string;
  color: string;
  metrics: FontMetrics;
  fontSize: number;
  letterSpacing: number;
  style: CSSProperties;
};

/*
 * Word by word, each color run's box narrowed by its kerning (font-metrics.ts),
 * including the pair it forms with the next run ("T."), so every run starts
 * where a browser puts it.
 */
function KernedText({ text, color, metrics, fontSize, letterSpacing, style }: KernedTextProps) {
  return (
    <div
      style={{
        display: 'flex',
        columnGap: metrics.advance(' ') * fontSize + letterSpacing,
        fontSize,
        letterSpacing,
        ...style,
      }}
    >
      {toWords(text, color).map(({ start, runs }) => (
        <div key={start} style={{ display: 'flex' }}>
          {runs.map((run, index) => {
            const pair = run.text + (runs[index + 1]?.text.slice(0, 1) ?? '');
            return (
              <span
                key={run.start}
                style={{ color: run.color, marginRight: kerningWithin(pair, metrics) * fontSize }}
              >
                {run.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

type OgImageProps = {
  locale: Locale;
  metrics: { name: FontMetrics; headline: FontMetrics };
  availability?: Availability;
};

export function OgImage({ locale, metrics, availability = site.availability }: OgImageProps) {
  const dictionary = getDictionary(locale);
  const { status } = availability;
  const tone = TONE[status];
  const grid = withAlpha(colors['fg-subtle'], 0.07);
  const bracket = { position: 'absolute', width: 40, height: 40 } as const;

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: OG_IMAGE_SIZE.width,
        height: OG_IMAGE_SIZE.height,
        backgroundColor: colors.bg,
        backgroundImage: `linear-gradient(${grid} 1px, transparent 1px), linear-gradient(90deg, ${grid} 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
        color: colors.fg,
      }}
    >
      <span
        style={{
          ...bracket,
          top: 40,
          left: 40,
          borderTop: `4px solid ${colors.signal}`,
          borderLeft: `4px solid ${colors.signal}`,
        }}
      />
      <span
        style={{
          ...bracket,
          bottom: 40,
          right: 40,
          borderBottom: `4px solid ${colors.signal}`,
          borderRight: `4px solid ${colors.signal}`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          padding: '84px 96px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <svg width="56" height="56" viewBox="0 0 32 32" aria-hidden="true">
              <polygon points="0,0 32,0 32,22.4 22.4,32 0,32" fill={colors.accent} />
              <polygon
                points="6.73,6.3 12.24,6.3 15.5,16.85 18.76,6.3 24.27,6.3 18.68,24.3 12.32,24.3"
                fill={colors.bg}
              />
            </svg>
            <KernedText
              text={site.name}
              color={colors.fg}
              metrics={metrics.name}
              fontSize={30}
              letterSpacing={0.6}
              style={{ fontFamily: 'Chakra Petch', fontWeight: 600 }}
            />
          </div>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              height: 46,
              padding: '0 20px',
              border: `1px solid ${withAlpha(tone, 0.45)}`,
              backgroundColor: withAlpha(tone, 0.08),
              borderRadius: 999,
              fontFamily: 'JetBrains Mono',
              fontSize: 16,
              letterSpacing: 1.28,
              textTransform: 'uppercase',
              color: tone,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                ...(status === 'open'
                  ? { backgroundColor: tone }
                  : { border: `1px solid ${tone}` }),
              }}
            />
            {dictionary.availability[status].title}
          </span>
        </div>

        <KernedText
          text={dictionary.home.headline.toLocaleUpperCase(locale)}
          color={colors.fg}
          metrics={metrics.headline}
          fontSize={96}
          letterSpacing={-0.96}
          style={{
            // The board's `max-width: 15ch`.
            maxWidth: 15 * metrics.headline.advance('0') * 96,
            flexWrap: 'wrap',
            fontFamily: 'Chakra Petch',
            fontWeight: 700,
            lineHeight: 0.96,
          }}
        />

        <span
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 18,
            letterSpacing: 1.8,
            textTransform: 'uppercase',
            color: colors['fg-subtle'],
          }}
        >
          {dictionary.ogImage.tagline}
        </span>
      </div>
    </div>
  );
}
