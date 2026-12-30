import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
import { CALCULATOR_COUNTS } from '../../calculators/counts.ts';
import { TOPICS } from '../../data/topics.ts';
import { TOPIC_SUMMARIES } from '../../data/topicSummaries.ts';
import { PUBLIC_SITEMAP_PATHS, resolveSeoMetadata, SITE_ORIGIN } from '../seoConfig.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..', '..');

test('robots.txt allows Googlebot and references canonical Vercel sitemap', () => {
  const robotsPath = path.join(ROOT, 'public', 'robots.txt');
  assert.ok(fs.existsSync(robotsPath), 'public/robots.txt missing');
  const txt = fs.readFileSync(robotsPath, 'utf8');
  assert.match(txt, /User-agent:\s*\*/i);
  assert.match(txt, /Allow:\s*\//i);
  assert.doesNotMatch(txt, /Disallow:\s*\/$/im);
  assert.doesNotMatch(txt, /Disallow:\s*\/(assets|images|\*\.css|\*\.js)/i);
  assert.ok(txt.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));
});

test('sitemap.xml contains valid unique URLs matching public routes without removed/private paths', () => {
  const sitemapPath = path.join(ROOT, 'public', 'sitemap.xml');
  assert.ok(fs.existsSync(sitemapPath), 'public/sitemap.xml missing');
  const xml = fs.readFileSync(sitemapPath, 'utf8');

  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.ok(xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));

  const locs = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);
  assert.ok(locs.length >= 25, `Expected at least 25 sitemap URLs, found ${locs.length}`);
  assert.equal(new Set(locs).size, locs.length, 'Duplicate URLs detected in sitemap.xml');

  const expectedUrls = new Set([
    ...PUBLIC_SITEMAP_PATHS.map((p) => `${SITE_ORIGIN}${p === '/' ? '/' : p}`),
    ...TOPICS.map((t) => `${SITE_ORIGIN}/topic/${t.subject}/${t.slug}`),
  ]);

  assert.equal(locs.length, expectedUrls.size, 'Mismatch between sitemap.xml and verified public routes');
  for (const loc of locs) {
    assert.ok(loc.startsWith(SITE_ORIGIN), `Non-canonical origin in sitemap: ${loc}`);
    assert.ok(expectedUrls.has(loc), `Unexpected or unverified route in sitemap: ${loc}`);
    assert.ok(!loc.includes('/quizzes') && !loc.includes('/assignments'));
    assert.ok(!loc.includes('/search') && !loc.includes('/bookmarks'));
  }
});

test('index.html and SeoManager metadata avoid duplicate canonical tags and accidental noindex', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const canonicalMatches = html.match(/rel="canonical"/g) ?? [];
  assert.equal(canonicalMatches.length, 1, 'Expected exactly one canonical link in index.html');
  assert.ok(html.includes(`href="${SITE_ORIGIN}/"`));
  assert.ok(!/content="[^"]*noindex/i.test(html), 'Accidental noindex detected in index.html');
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('property="og:description"'));
  assert.ok(
    html.includes(`${CALCULATOR_COUNTS.total} verified calculators`),
    `index.html must reference ${CALCULATOR_COUNTS.total} verified calculators`,
  );
  assert.ok(
    !html.includes('37 verified calculators'),
    'Stale 37 verified calculators string must not return to index.html',
  );
  assert.match(html, /name="description"[\s\S]*?42 verified calculators/);
  assert.match(html, /property="og:description"[\s\S]*?42 verified calculators/);
  assert.match(html, /name="twitter:description"[\s\S]*?42 verified calculators/);

  for (const t of TOPIC_SUMMARIES) {
    const topicMeta = resolveSeoMetadata(`/topic/${t.subject}/${t.slug}`);
    assert.equal(topicMeta.robots, 'index, follow');
    assert.ok(topicMeta.title.includes(t.title));
    assert.equal(topicMeta.description, t.summary);
  }

  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();
  for (const p of PUBLIC_SITEMAP_PATHS) {
    const meta = resolveSeoMetadata(p);
    assert.equal(meta.robots, 'index, follow', `Public route ${p} must remain indexable`);
    assert.ok(!seenTitles.has(meta.title), `Duplicate title on ${p}`);
    assert.ok(!seenDescriptions.has(meta.description), `Duplicate description on ${p}`);
    seenTitles.add(meta.title);
    seenDescriptions.add(meta.description);
  }

  assert.equal(resolveSeoMetadata('/search').robots, 'noindex, follow');
  assert.equal(resolveSeoMetadata('/bookmarks').robots, 'noindex, follow');
  assert.equal(resolveSeoMetadata('/quizzes').robots, 'noindex, follow');
  assert.equal(resolveSeoMetadata('/assignments').robots, 'noindex, follow');
});

test('Google Search Console verification files exist byte-for-byte and are excluded from Vercel SPA rewrite', () => {
  const tokens = ['google2241649e71c23d30.html', 'google479c42c88005fb8c.html'];
  const vercelCfg = fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
  for (const filename of tokens) {
    const verifyPath = path.join(ROOT, 'public', filename);
    assert.ok(fs.existsSync(verifyPath), `public/${filename} missing`);
    const content = fs.readFileSync(verifyPath, 'utf8');
    assert.equal(content, `google-site-verification: ${filename}`);
    assert.ok(vercelCfg.includes(filename.replace('.html', '')), `${filename} missing from vercel.json`);
  }
});
