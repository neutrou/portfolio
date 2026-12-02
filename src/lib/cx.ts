type ClassValue = string | false | null | undefined;

/** Joins the truthy class names with a single space. */
export function cx(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}
