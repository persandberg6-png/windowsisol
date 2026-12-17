import test from 'node:test';
import assert from 'node:assert/strict';
import {
  constantTimeEqualText,
  extractBearerToken,
  hashPassword,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from './authCrypto.ts';

test('hashPassword and verifyPassword validate matching passwords and reject mismatches', async () => {
  const hash = await hashPassword('hemligt-losen-123');
  assert.ok(hash.startsWith('pbkdf2$100000$'));
  assert.equal(await verifyPassword('hemligt-losen-123', hash), true);
  assert.equal(await verifyPassword('fel-losen', hash), false);
});

test('signAdminToken and verifyAdminToken enforce signature and expiry', async () => {
  const secret = 'server-signing-secret-test';
  const token = await signAdminToken(secret, 60);
  assert.equal(await verifyAdminToken(token, secret), true);
  assert.equal(await verifyAdminToken(token, 'wrong-secret'), false);
  assert.equal(await verifyAdminToken(`${token}x`, secret), false);

  const expired = await signAdminToken(secret, -5);
  assert.equal(await verifyAdminToken(expired, secret), false);
});

test('constantTimeEqualText and extractBearerToken behave safely', async () => {
  assert.equal(await constantTimeEqualText('abc', 'abc'), true);
  assert.equal(await constantTimeEqualText('abc', 'abcd'), false);
  assert.equal(extractBearerToken('Bearer my.token.123'), 'my.token.123');
  assert.equal(extractBearerToken('Basic abc'), '');
  assert.equal(extractBearerToken(null), '');
});
