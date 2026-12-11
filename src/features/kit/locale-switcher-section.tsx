import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { KitCaption, KitGroup, KitSection } from './kit-section';

/*
 * The live switcher, each layout on its own. Switching here really changes
 * the kit's language (/en/kit ↔ /fr/kit): scroll and focus carry over, which
 * makes this section the test bed for the hand-off (kit sections have
 * data-anchor ids).
 */
export function LocaleSwitcherSection({ locale }: { locale: Locale }) {
  const labels = getDictionary(locale).language;
  return (
    <KitSection
      id="locale-switcher"
      title="Language switcher"
      description="components/layout/locale-switcher.tsx, the end of the header nav. Desktop: FR / EN links behind a divider. Mobile: a globe button opening a two-item menu. A switch keeps the path, query, hash, scroll position and focus, and saves the choice in the NEXT_LOCALE cookie."
    >
      <KitGroup title="Desktop (md and up)">
        <div className="flex items-center gap-7">
          <LocaleSwitcher
            locale={locale}
            labels={labels}
            variant="desktop"
            focusKeyPrefix="kit-desktop"
          />
        </div>
        <KitCaption name="variant='desktop'" detail="current language fg, aria-current" />
      </KitGroup>
      <KitGroup title="Mobile (below md)">
        <div className="border-line-subtle relative flex max-w-97.5 justify-end border-b px-4 py-3.5">
          <LocaleSwitcher
            locale={locale}
            labels={labels}
            variant="mobile"
            focusKeyPrefix="kit-mobile"
          />
        </div>
        <KitCaption name="variant='mobile'" detail="menu opens under its positioned parent" />
      </KitGroup>
    </KitSection>
  );
}
