import 'server-only';
import { site } from '@/config/site';
import { experience as experienceInput } from './experience';
import { processSteps as processInput } from './process';
import { projects as projectsInput } from './projects';
import { cvSchema } from './schemas/cv';
import { experienceSchema } from './schemas/experience';
import { processSchema } from './schemas/process';
import { projectsSchema } from './schemas/project';
import { projectContexts } from './schemas/project-contexts';
import { toolkitSchema } from './schemas/toolkit';
import { toolkit as toolkitInput } from './toolkit';

/*
 * The site's content, checked once when the module loads. Pages import from
 * here, never from the raw files: an invalid entry throws during
 * `next build`, with zod's path to the bad field.
 */

export const projects = projectsSchema
  .parse(projectsInput)
  .sort(
    (a, b) =>
      projectContexts.indexOf(a.context) - projectContexts.indexOf(b.context) ||
      a.number - b.number,
  );

export const experience = experienceSchema.parse(experienceInput);

export const toolkit = toolkitSchema.parse(toolkitInput);

export const processSteps = processSchema.parse(processInput);

export const cv = cvSchema.parse(site.cv);
