import { notFound } from 'next/navigation';

/* Any unknown path under a locale renders that locale's 404, not Next's default one. */
export default function UnknownPath() {
  notFound();
}
