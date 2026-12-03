import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDependencyPolicy, approvedException } from '../scripts/dependency-policy.ts';
import type { Manifest, Lockfile, DependencyPolicy } from '../scripts/dependency-policy.ts';

// Synthetic dependency graphs test policy behavior, not real project content.
function fixture(): { pkg: Manifest; lock: Lockfile; policy: DependencyPolicy } {
  return {
    pkg: { dependencies: { astro: '7.4.7' } },
    lock: { lockfileVersion: 3, packages: {
      'node_modules/astro': { version: '7.4.7', dependencies: { 'get-tsconfig': '5.0.0-beta.6' } },
      'node_modules/get-tsconfig': { version: '5.0.0-beta.6' },
    } },
    policy: { approvedPrereleases: [approvedException] },
  };
}
test('exact indirect exception required by stable Astro is accepted', () => {
  const { pkg, lock, policy } = fixture();
  assert.deepEqual(validateDependencyPolicy(pkg, lock, policy), [approvedException]);
});
test('another prerelease is rejected even when optional or added to policy', () => {
  const { pkg, lock, policy } = fixture();
  lock.packages['node_modules/another-package'] = { version: '1.0.0-beta.1', optional: true };
  assert.throws(() => validateDependencyPolicy(pkg, lock, policy), /Unapproved prerelease/);
  policy.approvedPrereleases.push('node_modules/another-package@1.0.0-beta.1');
  assert.throws(() => validateDependencyPolicy(pkg, lock, policy), /exact owner-approved/);
});
test('exception cannot authorize a direct dependency or unrelated Astro relationship', () => {
  for (const group of ['dependencies', 'devDependencies', 'optionalDependencies'] as const) {
    const { pkg, lock, policy } = fixture();
    pkg[group] = { ...pkg[group], 'get-tsconfig': '5.0.0-beta.6' };
    assert.throws(() => validateDependencyPolicy(pkg, lock, policy), /indirect/);
  }
  const { pkg, lock, policy } = fixture();
  lock.packages['node_modules/astro']!.dependencies = {};
  assert.throws(() => validateDependencyPolicy(pkg, lock, policy), /selected stable Astro/);
});
test('different beta version, unstable Astro and widened policy fail closed', () => {
  const { pkg, lock, policy } = fixture();
  lock.packages['node_modules/get-tsconfig']!.version = '5.0.0-beta.7';
  assert.throws(() => validateDependencyPolicy(pkg, lock, policy), /Unapproved prerelease/);
  const next = fixture();
  next.pkg.dependencies.astro = '7.4.7-beta.1';
  assert.throws(() => validateDependencyPolicy(next.pkg, next.lock, next.policy), /exact stable/);
  const extra = { ...fixture().policy, allowAllPrereleases: true };
  assert.throws(() => validateDependencyPolicy(fixture().pkg, fixture().lock, extra), /exact owner-approved/);
});
