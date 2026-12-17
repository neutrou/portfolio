import { z } from 'zod';
import { checkUnique, localized, slug, staticImage, text } from './fields';
import { projectContexts } from './project-contexts';

const projectCategories = ['web-app', 'interface', 'open-source', 'system', 'ai'] as const;

const projectSchema = z
  .strictObject({
    slug,
    number: z.int().positive(),
    category: z.enum(projectCategories),
    context: z.enum(projectContexts),
    year: z.int().min(2000).max(2100),
    teamSize: z.int().positive(),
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

export type Project = z.infer<typeof projectSchema>;
