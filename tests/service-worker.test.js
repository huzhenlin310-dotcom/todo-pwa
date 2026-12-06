const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const root = resolve(__dirname, '..');
const scope = 'https://example.test/todo/';

test('precaches the application at a GitHub Pages-style path and serves it offline', async () => {
  const source = await readFile(resolve(root, 'service-worker.js'), 'utf8');
  const registrations = {};
  const cacheEntries = new Map();
  const deleted = [];
  const cachePrefix = `long-term-goals-todo:${scope}:`;
  let claimed = false;
  let skipped = false;
  let offline = false;
  const cache = {
    async addAll(requests) {
      for (const request of requests) {
        assert.equal(request.cache, 'reload');
        assert(request.url.startsWith(scope));
        const file = new URL(request.url).pathname.slice('/todo/'.length) || 'index.html';
        cacheEntries.set(request.url, new Response(await readFile(resolve(root, file))));
      }
    },
    async match(key) { return cacheEntries.get(key)?.clone(); }
  };
  vm.runInNewContext(source, {
    URL, Request,
    self: {
      registration: { scope }, clients: { async claim() { claimed = true; } },
      async skipWaiting() { skipped = true; },
      addEventListener(name, action) { registrations[name] = action; }
    },
    caches: {
      async open(name) { assert.equal(name, `${cachePrefix}source`); return cache; },
      async keys() { return [`${cachePrefix}source`, `${cachePrefix}old`, 'another-app']; },
      async delete(name) { deleted.push(name); }
    },
    async fetch() { assert(!offline, 'Offline requests must be served from the cache'); }
  });

  function waitForEvent(name) {
    let work;
    registrations[name]({ waitUntil(promise) { work = promise; } });
    return work;
  }
  function request(url, mode = 'navigate', method = 'GET') {
    let response;
    registrations.fetch({ request: { url, mode, method }, respondWith(promise) { response = promise; } });
    return response;
  }

  await waitForEvent('install');
  assert.equal(skipped, false);
  function activate(build) {
    let matches;
    let work;
    registrations.message({ data: { type: 'activate-update', build },
      ports: [{ postMessage(value) { matches = value; } }], waitUntil(promise) { work = promise; } });
    return { matches, work };
  }
  assert.equal(activate('stale').matches, false);
  assert.equal(skipped, false);
  const { matches, work } = activate('source');
  assert.equal(matches, true);
  await work;
  assert.equal(skipped, true);
  await waitForEvent('activate');
  assert(claimed);
  assert.deepEqual(deleted, [`${cachePrefix}old`]);
  offline = true;
  const page = await (await request(`${scope}index.html?launch=1`)).text();
  assert.match(page, /<link rel="manifest" href="\.\/manifest\.webmanifest">/);
  const illustrations = [...page.matchAll(/<img class="screen-illustration\b[^>]*\bsrc="([^"]+)"/g)]
    .map(([, src]) => src);
  assert.equal(new Set(illustrations).size, 6, 'Each illustrated view has its own asset');
  for (const src of illustrations) {
    assert.match(src, /\.webp\?v=source$/);
    const response = await request(new URL(src, scope).href, 'same-origin');
    assert(response, `${src} should work offline`);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
  for (const file of ['styles.css?v=source', 'app.js?v=source', 'task-store.js?v=source', 'install-prompt.js?v=source',
    'app-update.js?v=source', 'manifest.webmanifest']) {
    assert((await (await request(scope + file, 'same-origin')).text()).length > 0, `${file} should work offline`);
  }
  assert.equal(await (await request(scope)).text(), page);
  assert.equal(request(`${scope}version.json?check=123`, 'same-origin'), undefined);
  assert.equal(request('https://example.test/another-app/'), undefined);
  assert.equal(request(scope, 'navigate', 'POST'), undefined);

  const manifest = await (await request(`${scope}manifest.webmanifest`, 'same-origin')).json();
  assert.equal(new URL(manifest.start_url, scope).href, scope);
  assert.equal(manifest.display, 'standalone');
  const [, favicon] = page.match(/<link rel="icon" href="([^"]+)"/);
  const [, touchIcon] = page.match(/<link rel="apple-touch-icon" href="([^"]+)"/);
  assert.equal(favicon, manifest.icons.find(icon => icon.sizes === '192x192').src);
  assert.match(manifest.icons.find(icon => icon.sizes === '512x512').purpose, /\bmaskable\b/);
  const icons = [...manifest.icons, { src: touchIcon, sizes: '180x180' }];
  for (const { src, sizes } of icons) {
    const size = Number(sizes.split('x')[0]);
    const bytes = Buffer.from(await (await request(new URL(src, scope).href, 'same-origin')).arrayBuffer());
    assert.equal(bytes.readUInt32BE(16), size);
    assert.equal(bytes.readUInt32BE(20), size);
  }
});
