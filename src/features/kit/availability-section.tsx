import type { Availability } from '@/content/schemas/availability';
import { AvailabilityCard } from '@/features/availability/availability-card';
import { AvailabilityChip } from '@/features/availability/availability-chip';
import type { Locale } from '@/i18n/config';
import { KitCaption, KitGroup, KitSection } from './kit-section';

/* Both statuses side by side; the site itself shows the one set in config/site.ts. */
const OPEN: Availability = {
  status: 'open',
  role: {
    en: 'Freelance fullstack work: web apps, dashboards, internal tools',
    fr: 'Missions freelance fullstack : applications web, tableaux de bord, outils internes',
  },
  where: { en: 'Remote', fr: 'À distance' },
  from: { en: 'Now', fr: 'Dès maintenant' },
  languages: { en: 'FR · EN', fr: 'FR · EN' },
};
const BOOKED: Availability = {
  status: 'booked',
  nextOpening: '2027-03',
  replyWithin: { en: '1-2 days', fr: '1 à 2 jours' },
};
const STATUSES = [
  { name: 'open', availability: OPEN },
  { name: 'booked', availability: BOOKED },
] as const;

export function AvailabilitySection({ locale }: { locale: Locale }) {
  return (
    <KitSection
      id="availability"
      title="Availability"
      description="features/availability. Both follow availability in config/site.ts (open or booked); shown here in both states. The chip sits in the Home hero and links to the About contact section; the card sits in that section. The card's values are sample data."
    >
      <KitGroup title="Chip">
        <ul className="flex flex-wrap gap-10">
          {STATUSES.map(({ name, availability }) => (
            <li key={name} data-testid={`availability-chip-${name}`}>
              <AvailabilityChip locale={locale} availability={availability} />
              <KitCaption name={`status: '${name}'`} detail="hover: brighter fill and border" />
            </li>
          ))}
        </ul>
      </KitGroup>

      <KitGroup title="Card">
        <ul className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          {STATUSES.map(({ name, availability }) => (
            <li key={name} data-testid={`availability-card-${name}`} className="max-w-[460px]">
              <AvailabilityCard locale={locale} availability={availability} />
              <KitCaption
                name={`status: '${name}'`}
                detail={
                  name === 'open'
                    ? 'three columns from md, label/value rows on mobile'
                    : 'two columns at every size'
                }
              />
            </li>
          ))}
        </ul>
      </KitGroup>
    </KitSection>
  );
}
