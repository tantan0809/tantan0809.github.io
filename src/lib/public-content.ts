import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { z } from 'astro/zod';
import { publicMediaPath, validateProjectSet, type PublicProject } from './project-schema.ts';
import { presentationMedia } from './project-presentation.ts';
import { approvedProfile, type PublicProfile } from './profile-schema.ts';

export function inside(root: string, target: string): boolean {
  const rel = relative(resolve(root), resolve(target));
  return rel === '' || (!rel.startsWith('..' + sep) && rel !== '..' && !rel.startsWith(sep) && !/^[A-Za-z]:/.test(rel));
}
export function regularTree(root: string): string[] {
  if (lstatSync(root).isSymbolicLink()) throw new Error('Symlinks are forbidden in public inputs.');
  return readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    const path = resolve(root, entry.name);
    if (entry.isSymbolicLink() || !inside(root, realpathSync(path))) throw new Error('Public input escapes its boundary.');
    if (entry.isDirectory()) return regularTree(path);
    if (!entry.isFile()) throw new Error('Only regular files are allowed.');
    return [path];
  });
}
export function resolveApprovedMedia(root: string, value: string): string {
  publicMediaPath.parse(value);
  const mediaRoot = resolve(root, 'public/media');
  regularTree(mediaRoot);
  const path = resolve(root, 'public', value.slice(1));
  if (!inside(mediaRoot, realpathSync(path)) || !lstatSync(path).isFile()) throw new Error('Invalid media boundary.');
  return path;
}

const sha = z.string().regex(/^[a-f0-9]{64}$/);
const media = z.object({ path: publicMediaPath, sha256: sha }).strict();
const releaseSchema = z.discriminatedUnion('phase', [
  z.object({ phase: z.literal('bootstrap'), projects: z.array(z.never()).length(0) }).strict(),
  z.object({
    phase: z.literal('release'),
    projects: z.array(z.object({ projectId: z.string().regex(/^[A-Z][A-Z0-9]*-\d{2,}$/),
      routeId: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), sha256: sha, media: z.array(media) }).strict()).min(1),
    profile: z.object({ sha256: sha, media: z.array(media) }).strict().optional(),
    favicon: sha,
  }).strict(),
]);
const json = (path: string): unknown => {
  if (!lstatSync(path).isFile() || lstatSync(path).isSymbolicLink()) throw new Error('Release inputs must be regular files.');
  return JSON.parse(readFileSync(path, 'utf8'));
};
function hashFile(path: string, expected: string) {
  if (!lstatSync(path).isFile() || lstatSync(path).isSymbolicLink()) throw new Error('Release inputs must be regular files.');
  if (createHash('sha256').update(readFileSync(path)).digest('hex') !== expected) throw new Error('Release file hash mismatch: ' + path);
}
function assertExact(actual: string[], expected: string[], message: string) {
  if (new Set(expected).size !== expected.length || new Set(actual).size !== actual.length || actual.length !== expected.length || actual.some(path => !expected.includes(path))) {
    throw new Error(message);
  }
}
const markers = (paths: string[]) => paths.filter(path => {
  if (!path.endsWith(sep + '.gitkeep')) return true;
  if (readFileSync(path).length) throw new Error('Release directories require empty directory markers.');
  return false;
});
const mediaKind = (path: string) => /\.pdf$/.test(path) ? 'document' : /\.(mp4|webm)$/.test(path) ? 'video' : 'image';

export function loadPublicRelease(root: string): { projects: PublicProject[]; assets: Set<string>; profile?: PublicProfile } {
  const release = releaseSchema.parse(json(resolve(root, 'content-release.json')));
  const projectRoot = resolve(root, 'src/content/projects');
  const projectFiles = markers(regularTree(projectRoot));
  const publicFiles = markers(regularTree(resolve(root, 'public')));
  const profileFile = resolve(root, 'src/data/profile-release.json');
  const assets = new Set<string>();
  if (markers(regularTree(resolve(root, 'src/assets'))).length) throw new Error('Unapproved bundled assets.');
  if (release.phase === 'bootstrap') {
    if (projectFiles.length) throw new Error('Bootstrap publication lock: production project count must remain zero.');
    if (publicFiles.length) throw new Error('Bootstrap publication lock: unapproved public media is forbidden.');
    if (existsSync(profileFile) && approvedProfile(json(profileFile))) throw new Error('Bootstrap profile must remain pending.');
    return { projects: [], assets };
  }
  assertExact(projectFiles, release.projects.map(entry => resolve(projectRoot, entry.routeId + '.json')), 'Project files do not match the release registry.');
  function verifyMedia(items: { path: string; sha256: string }[]) {
    for (const item of items) {
      const filename = resolveApprovedMedia(root, item.path);
      if (assets.has(filename)) throw new Error('Duplicate asset in the release registry: ' + item.path);
      hashFile(filename, item.sha256);
      assets.add(filename);
    }
  }
  const projects = validateProjectSet(release.projects.map(entry => {
    const path = resolve(projectRoot, entry.routeId + '.json');
    hashFile(path, entry.sha256);
    return json(path);
  }));
  for (const [index, entry] of release.projects.entries()) {
    const project = projects[index]!;
    if (project.projectId !== entry.projectId || project.routeId !== entry.routeId || !project.presentation) throw new Error('Project identity or presentation does not match the release registry.');
    assertExact(project.approvedMedia.map(item => item.path), entry.media.map(item => item.path), 'Project media does not match the release registry.');
    for (const item of project.approvedMedia) {
      if (mediaKind(item.path) !== item.kind) throw new Error('Media kind does not match extension: ' + item.path);
    }
    for (const ref of presentationMedia(project.presentation)) {
      if (!project.approvedMedia.some(item => item.path === ref.path && item.kind === ref.kind)) throw new Error('Unapproved presentation reference: ' + ref.path);
    }
    verifyMedia(entry.media);
  }
  const profile = approvedProfile(json(profileFile));
  if (release.profile && profile) {
    hashFile(profileFile, release.profile.sha256);
    const refs = [profile.image?.path, profile.cv, ...(profile.cvDownloads ?? []).map(item => item.path)].filter((value): value is string => Boolean(value));
    assertExact(refs, release.profile.media.map(item => item.path), 'Profile media does not match the release registry.');
    verifyMedia(release.profile.media);
  } else if (release.profile || profile) {
    throw new Error('Profile release does not match the registry.');
  }
  const favicon = resolve(root, 'public/favicon.svg');
  hashFile(favicon, release.favicon);
  assets.add(favicon);
  assertExact(publicFiles, [...assets], 'Public files do not match the release registry.');
  return { projects, assets, profile };
}

export function verifyPublicContent(root: string): { projectCount: number; mediaCount: number } {
  const { projects, assets } = loadPublicRelease(root);
  return { projectCount: projects.length, mediaCount: [...assets].filter(path => !path.endsWith(sep + 'favicon.svg')).length };
}
