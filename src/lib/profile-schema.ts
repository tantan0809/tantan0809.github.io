import { z } from 'astro/zod';
import { publicMediaPath } from './project-schema.ts';
const text = z.string().trim().min(1);
const external = z.url().refine(value => { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && u.hostname.includes('.') && !['127.0.0.1', 'localhost'].includes(u.hostname); }, 'Public HTTPS URL required.');
const image = z.object({ path: publicMediaPath.refine(p => /\.(avif|webp|png|jpg|jpeg|svg)$/.test(p)), alt: text }).strict();
const experience = z.object({ role: text, organization: text.optional(), period: text.optional(), description: text.optional(), contributions: z.array(text).default([]), kind: z.enum(['professional','education','laboratory','research']) }).strict();
export const profileSchema = z.object({
  displayName: text, brand: text.optional(), professionalTitle: text.optional(), tagline: text.optional(),
  biography: z.array(text).default([]), interests: z.array(text).default([]),
  expertise: z.array(z.object({ title: text, technologies: z.array(text).default([]) }).strict()).default([]),
  experience: z.array(experience).default([]),
  education: z.array(z.object({ title: text, institution: text.optional(), period: text.optional(), description: text.optional() }).strict()).default([]),
  achievements: z.array(z.object({ title: text, context: text.optional(), period: text.optional(), kind: z.enum(['research','competition','honor','award']) }).strict()).default([]),
  image: image.optional(), cv: publicMediaPath.refine(p => p.endsWith('.pdf')).optional(),
  cvDownloads: z.array(z.object({ language: z.enum(['en', 'vi']), path: publicMediaPath.refine(p => p.endsWith('.pdf')) }).strict()).max(2).optional(),
  links: z.array(z.object({ label: text, url: external }).strict()).default([]),
  email: z.email().refine(v => !/[\r\n?&#]/.test(v)).optional(),
  phone: z.string().regex(/^\+?[0-9]{7,15}$/).optional(),
}).strict();
export type PublicProfile = z.infer<typeof profileSchema>;
export const profileReleaseSchema = z.discriminatedUnion('publicationEligibility', [
  z.object({ publicationEligibility: z.literal('pending'), profile: z.null() }).strict(),
  z.object({ publicationEligibility: z.literal('approved'), profile: profileSchema }).strict(),
]);
export function approvedProfile(input: unknown): PublicProfile | undefined {
  const release = profileReleaseSchema.parse(input);
  return release.publicationEligibility === 'approved' ? release.profile : undefined;
}
