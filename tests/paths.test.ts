import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBase, withBase } from '../src/lib/paths.ts';

test('root and explicit local test base resolve internal URLs', () => {
  assert.equal(normalizeBase('/'), '/');
  assert.equal(normalizeBase('/__bootstrap-test__'), '/__bootstrap-test__/');
  assert.equal(withBase('', '/__bootstrap-test__/'), '/__bootstrap-test__/');
  assert.equal(withBase('media/example.png', '/__bootstrap-test__/'), '/__bootstrap-test__/media/example.png');
});
test('unsafe bases and internal paths fail closed', () => {
  for (const value of ['//', 'https://example.com', '//evil.test/', '/../private/', '/%2e%2e/', '/a?b', 'relative', '/a\\b']) {
    assert.throws(() => normalizeBase(value));
  }
  for (const value of ['../x', '/private', 'a/../../x', 'https://example.com', '%2e%2e/x']) {
    assert.throws(() => withBase(value, '/'));
  }
});
