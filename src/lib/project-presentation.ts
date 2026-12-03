import { z } from 'astro/zod';
import { publicMediaPath } from './media-path.ts';

const text = z.string().trim().min(1);
const figure = z.object({ path: publicMediaPath, caption: text.optional() }).strict();
const fact = z.object({ label: text, value: text }).strict();
const video = z.object({
  src: publicMediaPath, poster: publicMediaPath, title: text, description: text, portrait: z.boolean().optional(),
}).strict();
const table = z.object({ caption: text, headers: z.array(text).min(2), rows: z.array(z.array(text)).min(1) })
  .strict().refine(value => value.rows.every(row => row.length === value.headers.length), 'Table rows must match the headers.');
const section = z.object({
  title: text, paragraphs: z.array(text).optional(), bullets: z.array(text).optional(),
  media: publicMediaPath.optional(), caption: text.optional(), figures: z.array(figure).optional(),
  gallery: z.array(figure).optional(), videos: z.array(video).optional(), table: table.optional(),
  document: z.object({ path: publicMediaPath, preview: publicMediaPath, title: text }).strict().optional(),
  diagram: z.enum(['amr', 'sorting']).optional(), results: z.array(fact).optional(),
}).strict();

export const presentationSchema = z.object({
  coverImage: z.object({ path: publicMediaPath, alt: text, framing: z.enum(['contain', 'portrait-video']).optional() }).strict(),
  categoryLabel: text.optional(), statusLabel: text.optional(), hero: publicMediaPath.optional(), heroCaption: text.optional(),
  facts: z.array(fact), sections: z.array(section).min(1),
}).strict();

export function presentationMedia(p: z.infer<typeof presentationSchema>) {
  const refs: { path: string; kind: 'image' | 'video' | 'document' }[] = [{ path: p.coverImage.path, kind: 'image' }];
  if (p.hero) refs.push({ path: p.hero, kind: 'image' });
  for (const section of p.sections) {
    if (section.media) refs.push({ path: section.media, kind: 'image' });
    for (const figure of [...section.figures ?? [], ...section.gallery ?? []]) refs.push({ path: figure.path, kind: 'image' });
    for (const video of section.videos ?? []) refs.push({ path: video.src, kind: 'video' }, { path: video.poster, kind: 'image' });
    if (section.document) refs.push({ path: section.document.path, kind: 'document' }, { path: section.document.preview, kind: 'image' });
  }
  return refs;
}
