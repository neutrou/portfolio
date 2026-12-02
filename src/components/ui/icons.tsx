/*
 * Line icons from /design (24×24 grid, 2.25 stroke, currentColor). Decorative:
 * always aria-hidden, the accessible name comes from the surrounding text.
 */

type IconProps = { size: number; className?: string };

/** "→": primary buttons and tertiary links. */
export function ArrowRightIcon({ size, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** "↓": buttons that scroll to a section of the same page (About → #contact). */
export function ArrowDownIcon({ size, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
  );
}

/** Download tray: the "Download CV" button. */
export function DownloadIcon({ size, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 4v12M6 10l6 6 6-6M5 20h14" />
    </svg>
  );
}

/** "↗": links that leave the site (project live site and source). */
export function ExternalLinkIcon({ size, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      aria-hidden="true"
      className={className}
    >
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}
