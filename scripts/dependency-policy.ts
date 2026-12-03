export type Manifest = {
  dependencies: Record<string, string>;
  devDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
};
export type Lockfile = {
  lockfileVersion: number;
  packages: Record<string, { version?: string; optional?: boolean; dependencies?: Record<string, string> }>;
};
export type DependencyPolicy = { approvedPrereleases: string[] };
export const approvedException = 'node_modules/get-tsconfig@5.0.0-beta.6';

/** The owner authorized one transitive package/version, not a general beta opt-in. */
export function validateDependencyPolicy(pkg: Manifest, lock: Lockfile, policy: DependencyPolicy): string[] {
  if (lock.lockfileVersion !== 3) throw new Error('Lockfile v3 is required.');
  if (Object.keys(policy).length !== 1 || !Array.isArray(policy.approvedPrereleases) ||
      policy.approvedPrereleases.length !== 1 || policy.approvedPrereleases[0] !== approvedException) {
    throw new Error('Only the exact owner-approved exception may be declared.');
  }
  for (const group of [pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies]) {
    if (group?.['get-tsconfig']) throw new Error('get-tsconfig must remain an indirect Astro dependency.');
    for (const version of Object.values(group ?? {})) {
      if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Direct dependencies must use exact stable versions.');
    }
  }
  const astro = lock.packages['node_modules/astro'];
  if (!/^7\.\d+\.\d+$/.test(pkg.dependencies.astro ?? '') || astro?.version !== pkg.dependencies.astro ||
      astro.dependencies?.['get-tsconfig'] !== '5.0.0-beta.6') {
    throw new Error('Exception requires the exact parser dependency of the selected stable Astro 7 release.');
  }
  const prereleases = Object.entries(lock.packages)
    .filter(([, value]) => value.version?.includes('-'))
    .map(([location, value]) => location + '@' + value.version);
  if (prereleases.length !== 1 || prereleases[0] !== approvedException) {
    throw new Error('Unapproved prerelease dependency in lockfile: ' + prereleases.join(', '));
  }
  return prereleases;
}
