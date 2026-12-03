import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { appRoot } from './context.ts';

const fixtureRoot = resolve(appRoot, 'tests/fixtures/compiler-site');
const result = spawnSync(process.execPath, [resolve(appRoot, 'node_modules/astro/bin/astro.mjs'), 'build', '--root', fixtureRoot], {
  cwd: appRoot, stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
});
if (result.status !== 0) process.exit(result.status ?? 1);
for (const [route, marker] of [['markdown', 'SYNTHETIC_MARKDOWN_FIXTURE'], ['mdx', 'SYNTHETIC_MDX_FIXTURE']]) {
  const html = readFileSync(resolve(appRoot, '.test-output/compiler-dist', route!, 'index.html'), 'utf8');
  assert.ok(html.includes(marker!), 'Actual compiler output is missing ' + marker);
}
console.log('Markdown and MDX compiled by the stable Astro CLI in an isolated synthetic fixture site.');

for (const [route, marker] of [['synthetic-markdown','SYNTHETIC_CASE_MARKDOWN'],['synthetic-mdx','SYNTHETIC_CASE_MDX_COMPONENT']]) {
  const html=readFileSync(resolve(appRoot,'.test-output/compiler-dist/cases',route!,'index.html'),'utf8');
  assert.ok(html.includes(marker!)); assert.ok(html.includes('Back to projects')); assert.ok(html.includes('Contents'));
  assert.ok(!html.includes('No media supplied')); assert.ok(!html.includes('Download CV'));
}
console.log('Actual collection render() + case-study layout pass for isolated Markdown and MDX entries.');
