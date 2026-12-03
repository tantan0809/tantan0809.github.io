import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { projectSchema } from '../../../../src/lib/project-schema.ts';
export const collections = { cases: defineCollection({ loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/cases' }), schema: projectSchema }) };
