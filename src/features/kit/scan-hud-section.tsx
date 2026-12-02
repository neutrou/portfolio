import { ScanHud } from '@/components/ui/scan-hud';
import { KitCaption, KitSection } from './kit-section';
import { MotionPreview } from './motion-preview';

export function ScanHudSection() {
  return (
    <KitSection
      id="scan-hud"
      title="ScanHud"
      description="components/ui/scan-hud.tsx. Decorative and aria-hidden; every moving part stops under reduced motion. The bottom-right label is the live Luxembourg UTC offset (UTC+1 in winter, UTC+2 in summer). Shown at its About size for this viewport: on mobile it is a square, with smaller labels and brackets."
    >
      <MotionPreview>
        <ScanHud className="aspect-square max-w-[420px] md:aspect-auto md:min-h-[420px]" />
        <KitCaption
          name="<ScanHud />"
          detail="labels: topLeft, topRight, bottomLeft (bottom-right is the UTC offset)"
        />
      </MotionPreview>
    </KitSection>
  );
}
