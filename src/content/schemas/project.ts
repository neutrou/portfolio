import { z } from 'zod';
import { checkUnique, localized, slug, staticImage, text, webUrl } from './fields';

/** Filter categories, in the order the Projects page lists them. */
export const projectCategories = ['web-app', 'interface', 'open-source'] as const;

export const projectSchema = z
  .strictObject({
    slug,
    /** Shown as "01", "02"… on the card. */
    number: z.int().positive(),
    category: z.enum(projectCategories),
    title: localized(text),
    description: localized(text),
    stack: z.array(text).min(1),
    liveUrl: webUrl.optional(),
    sourceUrl: webUrl.optional(),
    image: staticImage,
  })
  .superRefine((project, ctx) => {
    if (!project.liveUrl && !project.sourceUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['liveUrl'],
        message: 'a project needs a liveUrl, a sourceUrl, or both',
      });
    }
    checkUnique(
      ctx,
      project.stack,
      'stack item',
      (item) => item,
      (i) => ['stack', i],
    );
  });

export const projectsSchema = z.array(projectSchema).superRefine((projects, ctx) => {
  checkUnique(
    ctx,
    projects,
    'slug',
    (p) => p.slug,
    (i) => [i, 'slug'],
  );
  checkUnique(
    ctx,
    projects,
    'number',
    (p) => p.number,
    (i) => [i, 'number'],
  );
});

export type ProjectCategory = (typeof projectCategories)[number];
export type Project = z.infer<typeof projectSchema>;
