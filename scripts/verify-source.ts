import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, extname, relative, resolve } from 'node:path';
import { appRoot } from './context.ts';
import { inside, loadPublicRelease } from '../src/lib/public-content.ts';
import { verifyDesignAssets } from './design-assets.ts';
const reviewedDesignAssets = verifyDesignAssets(appRoot);
const { assets: releaseAssets } = loadPublicRelease(appRoot);

const ignored = new Set(['.git', 'node_modules', 'dist', '.astro', '.test-output', 'coverage', '.impeccable']);
const forbidden = new Set(['project-data', 'planning', 'design-references', '.tools']);
let count = 0;
function scan(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) throw new Error('Symlinks are forbidden: ' + entry.name);
    if (forbidden.has(entry.name) || /^\.env(?:\.|$)/.test(entry.name)) throw new Error('Private input in app: ' + entry.name);
    if (ignored.has(entry.name)) continue;
    const path = resolve(dir, entry.name);
    if (!inside(appRoot, realpathSync(path))) throw new Error('Source boundary escape.');
    if (entry.isDirectory()) { scan(path); continue; }
    if (/\.(?:pdf|docx?|pptx?|xlsx?|png|jpe?g|webp|avif|svg|mp4|webm|zip|woff2?)$/i.test(entry.name) && !reviewedDesignAssets.has(path) && !releaseAssets.has(path)) throw new Error('Asset is not in the public release or design registry.');
    count++;
    if (!['.ts', '.mjs', '.astro', '.md', '.mdx', '.json', '.css'].includes(extname(path))) continue;
    const text = readFileSync(path, 'utf8');
    if (/[A-Za-z]:[\\/](?:EngineeringPortfolio|NCKH|Users)[\\/]/i.test(text)) throw new Error('Private absolute path: ' + relative(appRoot, path));
    const imports = text.matchAll(/(?:from\s*|import\s*\(|import\s*)['"]([^'"]+)['"]/g);
    for (const match of imports) {
      const specifier = match[1]!;
      if (/^(?:[A-Za-z]:|file:|\\|\/)/.test(specifier)) throw new Error('Absolute import is forbidden.');
      if (specifier.startsWith('.') && !inside(appRoot, resolve(dirname(path), specifier))) throw new Error('Import escapes application.');
    }
  }
}
scan(appRoot);
console.log(`Source boundary verified: ${count} files; no private directory or external filesystem import.`);
