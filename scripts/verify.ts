import { spawnSync } from 'node:child_process';
import { appRoot } from './context.ts';

if (!process.env.npm_execpath) throw new Error('Run verification using npm run verify.');
for (const step of ['verify:dependencies', 'verify:source', 'verify:content', 'test', 'check', 'test:compiler', 'build', 'verify:build', 'verify:audit']) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, 'run', step], {
    cwd: appRoot, stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log('All portfolio verification steps passed.');
