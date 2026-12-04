import { z } from 'zod';
import { checkUnique, localized, slug, text } from './fields';

export const toolkitItemSchema = z
  .strictObject({
    /** A technology name, the same in every locale. */
    name: text,
    /** "Most used": marked, focusable, with a tooltip. */
    highlight: z
      .strictObject({
        /** Accessible name, e.g. "TypeScript, my daily driver". */
        label: localized(text),
        /** Tooltip text. */
        tip: localized(text),
      })
      .optional(),
  })
  .superRefine((item, ctx) => {
    if (!item.highlight) return;
    // WCAG 2.5.3 Label in Name: the accessible name starts with the visible text.
    for (const [locale, label] of Object.entries(item.highlight.label)) {
      if (!label.startsWith(item.name)) {
        ctx.addIssue({
          code: 'custom',
          path: ['highlight', 'label', locale],
          message: `the accessible name must start with the visible name "${item.name}"`,
        });
      }
    }
  });

export const toolkitGroupSchema = z.strictObject({
  /** Stable across locales: the column's `data-anchor` is `toolkit-<id>`. */
  id: slug,
  title: localized(text),
  items: z.array(toolkitItemSchema).min(1),
});

export const toolkitSchema = z.array(toolkitGroupSchema).superRefine((groups, ctx) => {
  checkUnique(
    ctx,
    groups,
    'id',
    (group) => group.id,
    (i) => [i, 'id'],
  );
  // A technology appears in one column only.
  const seen = new Set<string>();
  groups.forEach((group, g) => {
    group.items.forEach((item, i) => {
      if (seen.has(item.name)) {
        ctx.addIssue({
          code: 'custom',
          path: [g, 'items', i, 'name'],
          message: `duplicate toolkit item "${item.name}"`,
        });
      }
      seen.add(item.name);
    });
  });
});

export type ToolkitItem = z.infer<typeof toolkitItemSchema>;
export type ToolkitGroup = z.infer<typeof toolkitGroupSchema>;
