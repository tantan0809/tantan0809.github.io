import { getCollection } from 'astro:content';
import release from '../../content-release.json';

export async function getPublicProjects() {
  const entries = await getCollection('projects');
  const byRoute = new Map(entries.map(entry => [entry.data.routeId, entry]));
  return release.projects.map(({ routeId }) => {
    const entry = byRoute.get(routeId);
    if (!entry) throw new Error('Approved project missing from collection: ' + routeId);
    return entry;
  });
}
