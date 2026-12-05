import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const targets = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id));
const inPageLinks = [...html.matchAll(/<a\b[^>]*\bhref="#([^"]+)"/g)].map(([, id]) => id);

test('every in-page link points to an existing section', () => {
  assert.ok(inPageLinks.length > 0, 'expected at least one in-page link');
  assert.deepEqual(inPageLinks.filter((id) => !targets.has(id)), []);
});

test('product cards link to the client-side detail route', () => {
  assert.match(html, /id="product-detail"/);
  assert.match(app, /href = `#product\/\$\{product\.id\}`/);
});
