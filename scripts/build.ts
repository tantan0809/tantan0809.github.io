import { spawnSync } from 'node:child_process';
import { appRoot } from './context.ts';
import { resolve } from 'node:path';
import { verifyPublicContent } from '../src/lib/public-content.ts';

verifyPublicContent(appRoot);
for (const guard of ['verify-dependencies.ts', 'verify-source.ts']) {
  const result = spawnSync(process.execPath, [resolve(appRoot, 'scripts', guard)], { cwd: appRoot, stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const result = spawnSync(process.execPath, [resolve(appRoot, 'node_modules/astro/bin/astro.mjs'), 'build'], {
  cwd: appRoot, stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
});
process.exit(result.status ?? 1);
