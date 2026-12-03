/** Base is a path, never a guessed production origin. */
export function normalizeBase(value: string): string {
  if (value === '/') return '/';
  if (!/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\/?$/.test(value)) {
    throw new Error('Base must be an absolute path containing safe path segments.');
  }
  return value.replace(/\/$/, '') + '/';
}
export function withBase(path: string, base: string): string {
  if (!/^(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]*$/.test(path) || path.split('/').some(p => p === '.' || p === '..')) {
    throw new Error('Internal URL must be a safe relative path.');
  }
  return normalizeBase(base) + path;
}
