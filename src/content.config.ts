import { defineCollection } from 'astro:content';
import { fileURLToPath } from 'node:url';
import { projectSchema } from './lib/project-schema.ts';
import { loadPublicRelease } from './lib/public-content.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const projects = defineCollection({
  loader: {
    name: 'approved-public-projects',
    load: async ({ store, logger, parseData }) => {
      const { projects } = loadPublicRelease(root);
      const validated = await Promise.all(projects.map(async data => ({
        id: data.routeId, data: await parseData({ id: data.routeId, data }),
      })));
      store.clear();
      for (const entry of validated) store.set(entry);
      logger.info('Verified public projects: ' + validated.length);
    },
  },
  schema: projectSchema,
});
export const collections = { projects };
