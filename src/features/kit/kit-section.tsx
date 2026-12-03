import type { ReactNode } from 'react';

type KitSectionProps = {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
};

export function KitSection({ id, title, description, children }: KitSectionProps) {
  return (
    <section
      id={id}
      data-anchor={id}
      aria-labelledby={`${id}-title`}
      className="border-line-subtle border-t py-12"
    >
      <h2 id={`${id}-title`} className="font-display text-28 font-bold uppercase">
        {title}
      </h2>
      {description ? (
        <p className="text-15 text-fg-muted mt-2 max-w-[72ch]">{description}</p>
      ) : null}
      <div className="mt-8 flex flex-col gap-10">{children}</div>
    </section>
  );
}

export function KitGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="eyebrow text-12 text-fg-subtle mb-4">{title}</h3>
      {children}
    </div>
  );
}

/** Mono caption under a demo: the class to use, then details. */
export function KitCaption({ name, detail }: { name: string; detail?: string }) {
  return (
    <p className="text-12 mt-2 font-mono">
      <span className="text-fg">{name}</span>
      {detail ? <span className="text-fg-subtle"> · {detail}</span> : null}
    </p>
  );
}
