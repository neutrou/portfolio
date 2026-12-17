'use client';

import { useEffect, useState } from 'react';
import { luxembourgUtcOffset } from '@/lib/utc-offset';

/**
 * The ScanHud's "UTC+1" label. Pages are static, so the server renders the
 * offset computed at build time (`initial`, passed by a server component so
 * hydration matches), then the browser recomputes it once mounted: the label
 * stays right even if the last deploy was before a clock change.
 */
export function UtcOffset({ initial }: { initial: string }) {
  const [label, setLabel] = useState(initial);

  useEffect(() => {
    setLabel(luxembourgUtcOffset(new Date()));
  }, []);

  return <>{label}</>;
}
