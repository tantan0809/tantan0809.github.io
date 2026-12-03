import test from 'node:test';
import assert from 'node:assert/strict';
import { uiHref, localMedia, youtubeEmbed } from '../src/lib/ui.ts';
import { withBase } from '../src/lib/paths.ts';
import { readFileSync } from 'node:fs';

test('UI links preserve optional data and repository base paths', () => {
  assert.equal(uiHref(undefined, '/sample/'), undefined);
  assert.equal(uiHref('/__design/#work', '/sample/'), '/sample/__design/#work');
  assert.equal(uiHref('/', '/sample/'), '/sample/');
  assert.equal(uiHref('#main', '/sample/'), '#main');
});
test('unsafe or empty destination fragments fail before rendering links', () => {
  for (const href of ['#', 'javascript:alert(1)', '//example.com', '/../private', '/x?query=1', '/x#bad#fragment', 'https://user:pass@example.com']) {
    assert.throws(() => uiHref(href, '/'));
  }
});
test('public HTTPS UI destinations stay unchanged', () => {
  assert.equal(uiHref('https://docs.astro.build/', '/sample/'), 'https://docs.astro.build/');
});
test('local media rejects filesystem and external boundary escapes', () => {
  assert.equal(localMedia('/sample/_astro/image.svg'), '/sample/_astro/image.svg');
  for (const src of ['https://example.com/a.png', '//example.com/x', '/src/../private.png', '/@fs/private.png', '/a.png?x=1', 'C:/private.png', '', ' ', '/media/%2e%2e/private.png', 'data:image/png;base64,AA==']) assert.throws(() => localMedia(src));
});
test('video provider URLs are normalized to privacy-enhanced embeds', () => {
  // Synthetic URL inputs validate parsing only; no external media is requested.
  assert.equal(youtubeEmbed('https://www.youtube.com/watch?v=M7lc1UVf-VE'), 'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE');
  for (const src of ['http://youtube.com/watch?v=M7lc1UVf-VE', 'https://example.com/video', 'javascript:alert(1)', 'https://www.youtube.com/watch?v=bad']) assert.throws(() => youtubeEmbed(src));
});

test('the actual Vite-inline fixture remains rejected; its local replacement is accepted', () => {
  const svg = readFileSync(new URL('../src/dev/assets/component-diagram.svg', import.meta.url));
  const rejectedInput = 'data:image/svg+xml;base64,' + svg.toString('base64');
  assert.throws(() => localMedia(rejectedInput), /application-local/);
  assert.throws(() => localMedia('/src/dev/assets/component-diagram.svg?no-inline'), /application-local/);
  assert.equal(localMedia('/src/dev/assets/component-diagram.svg'), '/src/dev/assets/component-diagram.svg');
});
test('preview media uses the repository prefix exactly once', () => {
  const value = withBase('src/dev/assets/component-diagram.svg', '/__phase04-test__/');
  assert.equal(localMedia(value), '/__phase04-test__/src/dev/assets/component-diagram.svg');
  assert.equal(localMedia(localMedia(value)), value);
  assert.equal(value.split('/__phase04-test__/').length - 1, 1);
});