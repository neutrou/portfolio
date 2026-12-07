export function ProjectsEmpty({ label }: { label: string }) {
  return (
    <p className="text-12 text-fg-subtle tracking-8 flex min-h-19 items-center px-4 font-mono uppercase">
      {label}
    </p>
  );
}
