import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';

const origin = 'https://adigungta2027.hephzibahbehulah.com';

test('the sitemap lists exactly the public game pages', async () => {
  const pages = (await readdir(new URL('../web/', import.meta.url)))
    .filter(name => name.endsWith('.html'))
    .map(name => origin + (name === 'index.html' ? '/' : '/' + name))
    .sort();
  const xml = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]).sort();
  assert.deepEqual(urls, pages);
  assert.match(xml, /xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/);
  const robots = await readFile(new URL('../robots.txt', import.meta.url), 'utf8');
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
});
