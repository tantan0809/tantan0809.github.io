import { z } from 'astro/zod';

export const publicMediaPath = z.string().regex(
  /^\/media\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:avif|webp|png|jpg|jpeg|svg|mp4|webm|pdf)$/,
  'Media must use a safe /media/ path inside public/media.',
);
