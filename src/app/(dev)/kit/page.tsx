import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isKitEnabled } from '@/features/kit/is-kit-enabled';
import { KitPage } from '@/features/kit/kit-page';

export const metadata: Metadata = {
  title: 'Kit',
  robots: { index: false, follow: false },
};

export default function Kit() {
  if (!isKitEnabled()) notFound();
  return <KitPage />;
}
