import { withBase } from './paths.ts';
import type { PublicProject } from './project-schema.ts';

export type NavigationItem = { label: string; href: string; current?: boolean };
export type MediaItem = { src: string; alt: string; caption?: string; framing?: 'contain' | 'portrait-video' };
export type ProjectCardData = {
  title: string; summary: string; category?: string; technologies?: string[];
  status?: PublicProject['developmentStatus']; statusLabel?: string; detailHref?: string; image?: MediaItem;
};
export function uiHref(value: string | undefined, base: string): string | undefined {
  if (!value) return undefined;
  if (/^#[A-Za-z][A-Za-z0-9_-]*$/.test(value)) return value;
  if (value.startsWith('https://')) {
    const url = new URL(value);
    if (url.username || url.password) throw new Error('Credentials are not allowed in UI links.');
    return url.href;
  }
  const [pathname, fragment, extra] = value.split('#');
  if (extra !== undefined || !pathname?.startsWith('/') || pathname.startsWith('//') ||
      (fragment !== undefined && !/^[A-Za-z][A-Za-z0-9_-]*$/.test(fragment))) throw new Error('Unsafe UI link.');
  return withBase(pathname.slice(1), base) + (fragment ? '#' + fragment : '');
}
export function localMedia(value: string): string {
  if (value.includes('%') || Array.from(value).some(char => char.charCodeAt(0) <= 32) || !value.startsWith('/') || value.startsWith('//') || /[\\?#]/.test(value) ||
      value.split('/').some(part => part === '.' || part === '..') || value.includes('/@fs/')) {
    throw new Error('Media must use an application-local asset URL.');
  }
  return value;
}
export function youtubeEmbed(value: string): string {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password ||
      !['www.youtube.com', 'youtube.com', 'youtu.be'].includes(url.hostname)) throw new Error('Unsupported video provider.');
  const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v');
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new Error('Invalid video ID.');
  return 'https://www.youtube-nocookie.com/embed/' + id;
}
