import { existsSync, readFileSync } from 'node:fs';
import { extname, relative, resolve, sep } from 'node:path';
import assert from 'node:assert/strict';
import { appRoot } from './context.ts';
import { loadPublicRelease, regularTree } from '../src/lib/public-content.ts';
import { normalizeBase } from '../src/lib/paths.ts';

const base = normalizeBase(process.env.PORTFOLIO_BASE ?? '/');
const productionSite = process.env.PORTFOLIO_SITE;
const output = resolve(appRoot, 'dist');
const files = regularTree(output);
const { projects, assets, profile } = loadPublicRelease(appRoot);
const routes = ['index.html', 'projects/index.html', 'experience/index.html', 'achievements/index.html', 'about/index.html', '404.html'];
routes.push(...projects.map(project => 'projects/' + project.routeId + '/index.html'));
assert.deepEqual(files.filter(path => path.endsWith('.html')).map(path => relative(output, path).split(sep).join('/')).sort(), routes.toSorted());

const parsed = new Map(routes.map(route => [route, readFileSync(resolve(output, route), 'utf8')]));
const html = parsed.get('index.html')!;
assert.match(html, new RegExp('data-project-count="' + projects.filter(project => project.featured).length + '"'));
if (projects.length === 0) assert.match(html, /No projects published yet/);
assert.ok(html.includes('href="' + base + '"'));
for (const [route, page] of parsed) {
  assert.equal([...page.matchAll(/<h1[ >]/g)].length, 1, route);
  assert.match(page, /name="description"/);
  if (!productionSite || !profile || route === '404.html') {
    assert.ok(page.includes('name="robots" content="noindex, nofollow"'), route + ' must be noindex');
    assert.ok(!page.includes('rel="canonical"'), route + ' must not advertise a public canonical URL');
  }
  else {
    const publicPath = base + route.replace(/index\.html$/, '');
    const canonical = new URL(publicPath, productionSite).href;
    assert.ok(page.includes('rel="canonical" href="' + canonical + '"'), route + ' canonical URL');
    assert.ok(page.includes('property="og:url" content="' + canonical + '"'), route + ' Open Graph URL');
    assert.doesNotMatch(page, /<meta[^>]+name="robots"[^>]+noindex/i, route + ' must be indexable in release');
  }
  assert.doesNotMatch(page, /href="#"|Profile layout example/);
  assert.ok(page.includes('href="' + base + 'projects/"'));
  if (profile) {
    assert.match(page, /property="og:title"/);
    assert.ok(page.includes('href="' + base + 'favicon.svg"'));
  }
  for (const [, url] of page.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
    if (!url?.startsWith('/') || url.startsWith('//')) continue;
    assert.ok(url.startsWith(base), route + ': missing base for ' + url);
    const target = decodeURIComponent(url.slice(base.length).split(/[?#]/)[0] ?? '');
    const file = resolve(output, target === '' || target.endsWith('/') ? target + 'index.html' : target);
    assert.ok(existsSync(file), route + ': missing destination ' + url);
  }
}

const sheets = [...html.matchAll(/href="([^"]+\.css)"/g)].map(match => match[1]!);
assert.ok(sheets.length > 0, 'Built HTML must load compiled CSS.');
const compiled = sheets.map(href => {
  assert.ok(href.startsWith(base + '_astro/'), 'Stylesheet must include the configured base.');
  return readFileSync(resolve(output, href.slice(base.length)), 'utf8');
}).join('\n');
assert.match(compiled, /\.font-bold\s*\{[^}]*font-weight:/);
assert.doesNotMatch(compiled, /@import\s*["']tailwindcss/);

if (productionSite) assert.ok(existsSync(resolve(output, 'sitemap.xml')));
if (process.env.PORTFOLIO_RELEASE === '1') {
  assert.ok(productionSite && profile && projects.length, 'Release output requires its official origin and approved content.');
}
const allowed = new Map([...assets].map(path => [resolve(output, relative(resolve(appRoot, 'public'), path)), path]));
for (const [path, source] of allowed) assert.ok(readFileSync(path).equals(readFileSync(source)), 'Built public asset differs: ' + path);
const generatedExtensions = new Set(['.html', '.css', '.js', '.woff2', '.txt']);
for (const path of files) {
  if (allowed.has(path)) continue;
  if (productionSite && path === resolve(output, 'sitemap.xml')) {
    const xml = readFileSync(path, 'utf8');
    assert.match(xml, /<urlset /);
    assert.ok(xml.includes(new URL(base, productionSite).href));
    const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    const expected = routes.filter(route => route !== '404.html').map(route => new URL(base + route.replace(/index\.html$/, ''), productionSite).href);
    assert.deepEqual(locations.sort(), expected.sort(), 'Sitemap must include only the indexable public pages.');
    continue;
  }
  if (path === resolve(output, 'media/.gitkeep') && readFileSync(path).length === 0) continue;
  const rel = relative(output, path).split(sep).join('/');
  const extension = extname(path);
  assert.ok(routes.includes(rel) || rel.startsWith('_astro/') && generatedExtensions.has(extension), 'Unexpected output: ' + rel);
  if (extension === '.woff2') continue;
  const text = readFileSync(path, 'utf8');
  assert.doesNotMatch(text, /(?:project-data[\\/]|PUBLICATION\.md|EVIDENCE\.md|[A-Za-z]:[\\/](?:Users|NCKH|EngineeringPortfolio)[\\/])/i);
  assert.doesNotMatch(text, /SYNTHETIC_(?:MARKDOWN|MDX)_FIXTURE|SYNTHETIC_CASE_|__DESIGN_PREVIEW_|__PAGE_FIXTURE_|\/__(?:design|pages|case-study)\/|motion-fixture|component-diagram/);
  assert.doesNotMatch(text, /Private content review|Missing information & sources|ABB-0[1-5]|IOT-0[12]|-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}/i);
}
console.log('Static output verified: ' + files.length + ' files, ' + routes.length + ' HTML routes, ' + projects.length + ' projects, ' + allowed.size + ' allowlisted assets. Base ' + base);
