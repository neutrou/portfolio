import { z } from 'zod';
import { checkUnique, localized, slug, staticImage, text } from './fields';

/** Shown as a tag on each project. */
export const projectCategories = ['web-app', 'interface', 'open-source'] as const;

/**
 * Where a project comes from, the Projects filter: `production` is anything
 * real people use, `scratch` the 42 work. Production projects are listed first.
 */
export const projectContexts = ['production', 'scratch'] as const;

export const projectSchema = z
  .strictObject({
    slug,
    number: z.int().positive(),
    category: z.enum(projectCategories),
    context: z.enum(projectContexts),
    year: z.int().min(2000).max(2100),
    /** People who built it: 1 is "Solo", more is "Team of N". */
    team: z.int().positive(),
    title: localized(text),
    description: localized(text),
    stack: z.array(text).min(1),
    image: staticImage.optional(),
  })
  .superRefine((project, ctx) => {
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
export type ProjectContext = (typeof projectContexts)[number];
export type Project = z.infer<typeof projectSchema>;
