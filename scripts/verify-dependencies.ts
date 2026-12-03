import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { appRoot } from './context.ts';
import { validateDependencyPolicy } from './dependency-policy.ts';
import type { Manifest, Lockfile, DependencyPolicy } from './dependency-policy.ts';

const pkg = JSON.parse(readFileSync(resolve(appRoot, 'package.json'), 'utf8')) as Manifest;
const lock = JSON.parse(readFileSync(resolve(appRoot, 'package-lock.json'), 'utf8')) as Lockfile;
const policy = JSON.parse(readFileSync(resolve(appRoot, 'dependency-policy.json'), 'utf8')) as DependencyPolicy;
const prereleases = validateDependencyPolicy(pkg, lock, policy);
console.log(JSON.stringify({ lockfileVersion: lock.lockfileVersion, astro: pkg.dependencies.astro,
  prereleases, dependency: 'astro -> get-tsconfig', directParserDependency: false }));
