import { createHash } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseDocument } from 'yaml';
import { appRoot } from '../scripts/context.ts';
import { projectSchema, validateProjectSet, publicMediaPath } from '../src/lib/project-schema.ts';
import { inside, resolveApprovedMedia, verifyPublicContent } from '../src/lib/public-content.ts';

const raw = readFileSync(new URL('./fixtures/synthetic-project.md', import.meta.url), 'utf8');
const frontmatter = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
assert.ok(frontmatter);
const document = parseDocument(frontmatter, { uniqueKeys: true });
assert.equal(document.errors.length, 0);
const synthetic = document.toJS({ maxAliasCount: 0 }) as Record<string, unknown>;

function sandbox(run: (root: string) => void): void {
  const testRoot = resolve(appRoot, '.test-output');
  mkdirSync(testRoot, { recursive: true });
  const root = mkdtempSync(resolve(testRoot, 'content-'));
  try {
    mkdirSync(resolve(root, 'src/content/projects'), { recursive: true });
    mkdirSync(resolve(root, 'src/assets'), { recursive: true });
    mkdirSync(resolve(root, 'public/media'), { recursive: true });
    writeFileSync(resolve(root, 'content-release.json'), JSON.stringify({ phase: 'bootstrap', projects: [] }));
    run(root);
  } finally {
    if (!inside(testRoot, root) || root === testRoot) throw new Error('Unsafe test cleanup.');
    rmSync(root, { recursive: true, force: true });
  }
}
test('explicitly synthetic fixture is accepted; unknown optional fields stay absent', () => {
  const parsed = projectSchema.parse(synthetic);
  assert.equal(parsed.projectId, 'TEST-01');
  assert.equal(parsed.timeline, undefined);
  assert.equal(parsed.githubUrl, undefined);
  assert.deepEqual(parsed.approvedMedia, []);
  assert.equal(validateProjectSet([synthetic]).length, 1);
});
test('pending, denied, missing approval and unknown private fields are rejected', () => {
  for (const publicationEligibility of ['pending', 'denied', undefined]) {
    assert.equal(projectSchema.safeParse({ ...synthetic, publicationEligibility }).success, false);
  }
  assert.equal(projectSchema.safeParse({ ...synthetic, privateEvidence: 'unapproved' }).success, false);
});
test('project IDs and route IDs must be unique', () => {
  assert.throws(() => validateProjectSet([synthetic, { ...synthetic, routeId: 'another' }]), /Duplicate/);
  assert.throws(() => validateProjectSet([synthetic, { ...synthetic, projectId: 'TEST-02' }]), /Duplicate/);
});
test('unsafe external URLs, timelines and media paths are rejected', () => {
  for (const videoUrl of ['http://example.com/video', 'file:///private.mp4', 'javascript:alert(1)', 'https://localhost/a', 'https://user:pass@example.com/a']) {
    assert.equal(projectSchema.safeParse({ ...synthetic, videoUrl }).success, false);
  }
  assert.equal(projectSchema.safeParse({ ...synthetic, githubUrl: 'https://example.com/repo' }).success, false);
  assert.equal(projectSchema.safeParse({ ...synthetic, timeline: { start: '2026-13' } }).success, false);
  assert.equal(projectSchema.safeParse({ ...synthetic, timeline: { start: '2026-02', end: '2026-01' } }).success, false);
  for (const path of ['/media/../secret.png', '/media/%2e%2e/x.png', '../private.png', '/media/a\\b.png', 'C:/private.png', '/media/a.png?secret']) {
    assert.equal(publicMediaPath.safeParse(path).success, false);
  }
});
test('valid public URLs, optional timeline, role and approved media parse', () => {
  assert.equal(projectSchema.safeParse({ ...synthetic, githubUrl: 'https://github.com/example/synthetic-fixture', videoUrl: 'https://example.com/video', individualRole: 'Synthetic role only', timeline: { start: '2026-01' }, approvedMedia: [{ path: '/media/synthetic.png', alt: 'Synthetic test', kind: 'image' }] }).success, true);
});
test('empty production is valid; a frontmatter approval cannot unlock publication', () => sandbox(root => {
  assert.deepEqual(verifyPublicContent(root), { projectCount: 0, mediaCount: 0 });
  writeFileSync(resolve(root, 'src/content/projects/unapproved.md'), raw);
  assert.throws(() => verifyPublicContent(root), /count must remain zero/);
}));
test('nonempty or modified release declaration fails closed', () => sandbox(root => {
  writeFileSync(resolve(root, 'content-release.json'), JSON.stringify({ phase: 'bootstrap', projects: ['TEST-01'] }));
  assert.throws(() => verifyPublicContent(root));
  writeFileSync(resolve(root, 'content-release.json'), JSON.stringify({ phase: 'curated-release', projects: [] }));
  assert.throws(() => verifyPublicContent(root));
}));
test('media resolution checks actual files and rejects missing or linked content', () => sandbox(root => {
  writeFileSync(resolve(root, 'public/media/synthetic.png'), 'Synthetic bytes, not a real image.');
  assert.equal(resolveApprovedMedia(root, '/media/synthetic.png'), resolve(root, 'public/media/synthetic.png'));
  assert.throws(() => resolveApprovedMedia(root, '/media/missing.png'));
  assert.throws(() => verifyPublicContent(root), /media is forbidden/);
  mkdirSync(resolve(root, 'outside-media'));
  symlinkSync(resolve(root, 'outside-media'), resolve(root, 'public/media/link'), 'junction');
  assert.throws(() => resolveApprovedMedia(root, '/media/synthetic.png'), /boundary|Symlink/);
}));
test('private directory traversal cannot pass lexical boundary checks', () => {
  assert.equal(inside(appRoot, resolve(appRoot, '../project-data')), false);
  assert.equal(inside(appRoot, resolve(appRoot, 'public/media')), true);
});

test('directory markers cannot hide content', () => sandbox(root => {
  writeFileSync(resolve(root, 'src/content/projects/.gitkeep'), 'Unapproved synthetic text');
  assert.throws(() => verifyPublicContent(root), /empty directory markers/);
}));
test('assets outside public media are also locked', () => sandbox(root => {
  writeFileSync(resolve(root, 'public/unapproved.txt'), 'Synthetic unapproved asset');
  assert.throws(() => verifyPublicContent(root), /media is forbidden/);
}));
test('controlled release rejects extra project files and media, and altered copies', () => sandbox(root => {
  const sha = (value: string) => createHash('sha256').update(value).digest('hex');
  const path = '/media/synthetic.png';
  const picture = 'Synthetic image fixture';
  const favicon = '<svg xmlns="http://www.w3.org/2000/svg"/>';
  const coverImage = { path, alt: 'Synthetic cover' };
  const project = JSON.stringify({
    ...synthetic,
    approvedMedia: [{ ...coverImage, kind: 'image' }],
    presentation: { coverImage, facts: [], sections: [{ title: 'Synthetic section' }] },
  });
  const parsed = projectSchema.parse(JSON.parse(project));
  const entry = { projectId: parsed.projectId, routeId: parsed.routeId, sha256: sha(project), media: [{ path, sha256: sha(picture) }] };
  writeFileSync(resolve(root, 'content-release.json'), JSON.stringify({ phase: 'release', projects: [entry], favicon: sha(favicon) }));
  mkdirSync(resolve(root, 'src/data'));
  writeFileSync(resolve(root, 'src/data/profile-release.json'), JSON.stringify({ publicationEligibility: 'pending', profile: null }));
  writeFileSync(resolve(root, 'src/content/projects/' + entry.routeId + '.json'), project);
  writeFileSync(resolve(root, 'public/favicon.svg'), favicon);
  writeFileSync(resolve(root, 'public' + path), picture);
  assert.deepEqual(verifyPublicContent(root), { projectCount: 1, mediaCount: entry.media.length });
  const extra = resolve(root, 'src/content/projects/unapproved.json');
  writeFileSync(extra, JSON.stringify({ ...synthetic, publicationEligibility: 'approved' }));
  assert.throws(() => verifyPublicContent(root), /Project files do not match/);
  rmSync(extra);
  const extraAsset = resolve(root, 'public/media/unapproved.png');
  writeFileSync(extraAsset, 'Unapproved');
  assert.throws(() => verifyPublicContent(root), /Public files do not match/);
  rmSync(extraAsset);
  writeFileSync(resolve(root, 'public' + entry.media[0].path), 'Changed since approval');
  assert.throws(() => verifyPublicContent(root), /hash mismatch/);
}));
