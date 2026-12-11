/*
 * `production` is anything real people use, `scratch` the 42 work.
 * No zod here: the filter's client code imports it.
 */
export const projectContexts = ['production', 'scratch'] as const;

export type ProjectContext = (typeof projectContexts)[number];

export const toProjectContext = (value: string | null | undefined): ProjectContext | null =>
  projectContexts.find((context) => context === value) ?? null;
