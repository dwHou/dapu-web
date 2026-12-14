import test from 'node:test';
import assert from 'node:assert/strict';
import { deploymentConfig } from '../src/lib/deployment.mjs';

test('Pages defaults preserve the dapu project subpath', () => {
  assert.deepEqual(deploymentConfig({}), { site: 'https://dwhou.github.io', base: '/dapu-web/' });
});

test('a standalone repository or custom domain can use the root path', () => {
  assert.deepEqual(deploymentConfig({ SITE_URL: 'https://example.com/', BASE_PATH: '/' }), { site: 'https://example.com', base: '/' });
});

test('reject non-HTTPS, credential-bearing or non-origin site settings', () => {
  for (const site of ['http://example.com', 'javascript:alert(1)', 'https://user:secret@example.com', 'https://example.com/path', 'https://example.com/?x=1', 'https://example.com/#x', 'invalid', 42, 'x'.repeat(2049)]) {
    assert.throws(() => deploymentConfig({ SITE_URL: site }), /SITE_URL/);
  }
});

test('reject traversal, encoded, queried and malformed base paths', () => {
  for (const base of ['dapu', '/dapu', '//', '/../', '/%2e%2e/', '/dapu/?x=1', '/dapu/#x', '/two words/', '/a\\b/', 42, `/${'a'.repeat(201)}/`]) {
    assert.throws(() => deploymentConfig({ BASE_PATH: base }), /BASE_PATH/);
  }
});
