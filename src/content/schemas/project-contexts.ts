/*
 * Where a project comes from, the Projects filter: `production` is anything
 * real people use, `scratch` the 42 work. Production projects are listed first.
 * No zod here: the filter's client code imports it.
 */
export const projectContexts = ['production', 'scratch'] as const;

export type ProjectContext = (typeof projectContexts)[number];

/** A URL value as a context; anything else (missing, unknown) is no filter. */
export const toProjectContext = (value: string | null | undefined): ProjectContext | null =>
  projectContexts.find((context) => context === value) ?? null;
