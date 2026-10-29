const { test } = require('node:test')
const assert = require('node:assert/strict')
const { token, digest, hashPassword, verifyPassword } = require('../dist/common/security')
const { validSession } = require('../dist/modules/sessions/sessions.service')

test('tokens opacos usam 256 bits e hashes determinísticos', () => {
  const a = token(), b = token()
  assert.match(a, /^[A-Za-z0-9_-]{43}$/)
  assert.notEqual(a, b)
  assert.equal(Buffer.from(a, 'base64url').length, 32)
  assert.equal(digest(a), digest(a))
  assert.notEqual(digest(a), a)
})
test('Argon2id valida a senha correta e rejeita a incorreta', async () => {
  const password = token(), hash = await hashPassword(password)
  assert.match(hash, /^\$argon2id\$/)
  assert.equal(await verifyPassword(hash, password), true)
  assert.equal(await verifyPassword(hash, token()), false)
})
test('sessões exigem identidade ativa e QR ativo', () => {
  const session = { userId: 'u', administratorId: null, expiresAt: new Date(Date.now() + 10000), revokedAt: null,
    user: { status: 'ACTIVE' }, credential: { revokedAt: null } }
  assert.equal(validSession(session, false), true)
  assert.equal(validSession(session, true), false)
  assert.equal(validSession({ ...session, expiresAt: new Date(0) }), false)
  assert.equal(validSession({ ...session, revokedAt: new Date() }), false)
  assert.equal(validSession({ ...session, user: { status: 'BLOCKED' } }), false)
  assert.equal(validSession({ ...session, credential: { revokedAt: new Date() } }), false)
})
