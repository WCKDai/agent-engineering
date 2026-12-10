import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../worker.mjs';

const location = async (url) => {
  const response = await worker.fetch(new Request(url), {});
  assert.equal(response.status, 308, url);
  return response.headers.get('location');
};

test('every CREED host redirects to invincible.run', async () => {
  for (const host of ['creed.sh', 'www.creed.sh', 'adamant.cc', 'www.adamant.cc']) {
    assert.equal(await location(`https://${host}/`), 'https://invincible.run/');
  }
});

test('known CREED URLs map to their Invincible equivalents, keeping the query', async () => {
  const cases = {
    '/creed.md': '/STANDARD.md',
    '/llms.txt': '/llms.txt',
    '/agents.json': '/llms.txt',
    '/downloads/eng-kit.zip': '/invincible-kit.zip',
    '/skills/repo-intelligence/SKILL.md?from=agent': '/kit/skills/repo-intelligence/SKILL.md?from=agent',
    '/references/evidence.md': '/kit/references/evidence.md',
    '/docs/gaps.html': '/kit/docs/GAPS.md',
    '/docs/evidence.html?next=https://example.org': '/?next=https://example.org',
  };
  for (const [from, to] of Object.entries(cases)) {
    assert.equal(await location(`https://creed.sh${from}`), `https://invincible.run${to}`);
  }
});

test('path traversal and odd skill names fall back to the home page', async () => {
  assert.equal(await location('https://creed.sh/skills/../../etc/SKILL.md'), 'https://invincible.run/');
  assert.equal(await location('https://creed.sh/skills/Bad_Name/SKILL.md'), 'https://invincible.run/');
});

test('worker preview hosts still serve the archived site', async () => {
  for (const host of ['adamant.example.workers.dev', 'creed.sh.example.org']) {
    const request = new Request(`https://${host}/creed.md`);
    let received;
    const response = await worker.fetch(request, { ASSETS: { fetch: async (value) => {
      received = value;
      return new Response('creed');
    } } });
    assert.equal(received, request);
    assert.equal(await response.text(), 'creed');
  }
});
