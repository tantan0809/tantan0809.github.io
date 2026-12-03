import { z } from 'astro/zod';
import { publicMediaPath } from './media-path.ts';
import { presentationSchema } from './project-presentation.ts';

const text = z.string().trim().min(1);
const safeRoute = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const httpsUrl = z.url().refine(value => {
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password &&
    !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && url.hostname.includes('.');
}, 'A public HTTPS URL without credentials is required.');
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
export { publicMediaPath };
export const projectSchema = z.object({
  projectId: z.string().regex(/^[A-Z][A-Z0-9]*-[0-9]{2,}$/),
  title: text,
  routeId: safeRoute,
  summary: text,
  engineeringCategory: z.enum(['robotics', 'embedded-iot', 'control-automation', 'computer-vision', 'industrial-robotics']),
  projectType: z.enum(['research', 'personal', 'industrial', 'coursework', 'competition']),
  developmentStatus: z.enum(['completed', 'completed-evaluation', 'in-development', 'unconfirmed']),
  timeline: z.object({ start: month.optional(), end: month.optional() }).strict()
    .refine(t => !!t.start || !!t.end, 'Omit an unknown timeline.')
    .refine(t => !t.start || !t.end || t.start <= t.end, 'Timeline end precedes start.').optional(),
  individualRole: text.optional(),
  technologyStack: z.array(text).default([]),
  featured: z.boolean().default(false),
  approvedMedia: z.array(z.object({
    path: publicMediaPath, alt: text, kind: z.enum(['image', 'video', 'document']),
  }).strict()).default([]),
  githubUrl: httpsUrl.refine(value => {
    const url = new URL(value);
    return url.hostname === 'github.com' && /^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(url.pathname)
      && !url.search && !url.hash;
  }, 'Use a public GitHub repository URL.').optional(),
  videoUrl: httpsUrl.optional(),
  presentation: presentationSchema.optional(),
  publicationEligibility: z.literal('approved'),
}).strict();

export type PublicProject = z.infer<typeof projectSchema>;
export function validateProjectSet(input: unknown[]): PublicProject[] {
  const projects = input.map(value => projectSchema.parse(value));
  const ids = new Set<string>();
  const routes = new Set<string>();
  for (const project of projects) {
    if (ids.has(project.projectId) || routes.has(project.routeId)) {
      throw new Error('Duplicate project ID or route ID.');
    }
    ids.add(project.projectId);
    routes.add(project.routeId);
  }
  return projects;
}
