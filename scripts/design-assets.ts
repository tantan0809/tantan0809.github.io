import { readFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { regularTree } from '../src/lib/public-content.ts';

type Entry = { file: string; sha256: string; source?: string };
/** Reviewed UI assets are separate from still-empty engineering media. */
export function verifyDesignAssets(root: string): Set<string> {
  const allowed = new Set<string>();
  for (const group of [
    { dir: 'src/styles/fonts', names: ['InterVariable.woff2', 'Inter-LICENSE.txt', 'JetBrainsMono-Regular.woff2', 'JetBrainsMono-OFL.txt'] },
    { dir: 'src/dev/assets', names: ['component-diagram.svg', 'motion-fixture.webm'] },
  ]) {
    const folder = resolve(root, group.dir);
    const manifest = JSON.parse(readFileSync(resolve(folder, 'manifest.json'), 'utf8')) as { files: Entry[] };
    const files = regularTree(folder);
    if (!Array.isArray(manifest.files) || manifest.files.length !== group.names.length ||
        files.length !== group.names.length + 1) throw new Error('Unexpected design asset manifest.');
    for (const name of group.names) {
      const entry = manifest.files.find(file => file.file === name);
      if (!entry || basename(entry.file) !== entry.file) throw new Error('Missing approved UI asset.');
      const path = resolve(folder, entry.file);
      const data = readFileSync(path);
      if (createHash('sha256').update(data).digest('hex') !== entry.sha256) throw new Error('UI asset hash mismatch.');
      if (name.endsWith('.woff2') && data.subarray(0, 4).toString() !== 'wOF2') throw new Error('Invalid font.');
      if (group.dir.endsWith('fonts')) {
        if (!entry.source?.startsWith('https://raw.githubusercontent.com/')) throw new Error('Missing official font origin.');
        if (name.endsWith('.txt') && !data.toString().includes('SIL OPEN FONT LICENSE')) throw new Error('Font license missing.');
      }
      allowed.add(path);
    }
  }
  return allowed;
}
