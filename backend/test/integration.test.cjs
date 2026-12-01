const { describe, it, before, after, beforeEach, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const { randomBytes } = require('node:crypto')
const { PrismaClient } = require('@prisma/client')
const { JwtService } = require('@nestjs/jwt')
const { hashPassword, token, digest } = require('../dist/common/security')

if (!process.env.TEST_DATABASE_URL || !new URL(process.env.TEST_DATABASE_URL).pathname.endsWith('/campvote_test')) {
  throw new Error('Defina TEST_DATABASE_URL apontando exclusivamente para um banco descartável campvote_test, com migrations aplicadas.')
}
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
process.env.JWT_SECRET = randomBytes(48).toString('hex')
process.env.APP_ORIGINS = 'http://localhost:5173'
process.env.NODE_ENV = 'test'
const { bootstrap } = require('../dist/main')
const db = new PrismaClient()
let app, base, admin, adminPassword, adminToken, user, candidate, qr, category

async function call(path, body, access = adminToken, cookies = '', method = body === undefined ? 'GET' : 'POST') {
  const headers = { 'Content-Type': 'application/json', Origin: process.env.APP_ORIGINS, 'X-Campvote-Request': '1' }
  if (access) headers.Authorization = `Bearer ${access}`
  if (cookies) headers.Cookie = cookies
  const response = await fetch(base + '/api' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  return { status: response.status, body: await response.json(), cookies: response.headers.getSetCookie().map(c => c.split(';')[0]).join('; ') }
}
async function participant(raw = qr, extra = {}) {
  const result = await call('/auth/qr/login', { token: raw, ...extra }, null)
  assert.equal(result.status, 201, JSON.stringify(result.body))
  return result
}
describe('API real com PostgreSQL', { concurrency: false }, () => {
  before(async () => { await db.$connect(); adminPassword = token() })
  beforeEach(async () => {
    await db.$executeRawUnsafe('TRUNCATE "User", "Administrator", "Category", "AuthRate" CASCADE')
    admin = await db.administrator.create({ data: { name: 'Organizador de teste', email: `${token().toLowerCase()}@example.test`, passwordHash: await hashPassword(adminPassword) } })
    app = await bootstrap(0)
    base = (await app.getUrl()).replace('[::1]', '127.0.0.1').replace('0.0.0.0', '127.0.0.1')
    adminToken = undefined
    const login = await call('/admin/auth/login', { email: admin.email, password: adminPassword }, null)
    assert.equal(login.status, 201)
    adminToken = login.body.accessToken
    user = (await call('/admin/users', { name: 'Eleitor', birthDate: '2000-01-01' })).body
    candidate = (await call('/admin/users', { name: 'Candidato', birthDate: '2001-01-01' })).body
    qr = (await call(`/admin/users/${user.id}/qrcode`, {})).body.token
    category = (await call('/setup/categories', { name: 'Categoria' })).body
    await call(`/admin/categories/${category.id}/toggle-voting`, {})
  })
  afterEach(async () => { if (app) await app.close() })
  after(async () => { await db.$disconnect() })
  it('login administrativo válido e inválido, sem vazamento de hash', async () => {
    const good = await call('/admin/auth/me')
    assert.equal(good.status, 200); assert.equal(good.body.isAdmin, true)
    assert.equal(good.body.passwordHash, undefined)
    const bad = await call('/admin/auth/login', { email: admin.email, password: token() }, null)
    assert.equal(bad.status, 401)
  })
  it('valida QR e cria somente sessão participante; armazena apenas hash', async () => {
    const valid = await call('/auth/qr/validate', { token: qr }, null)
    assert.equal(valid.status, 201); assert.equal(valid.body.valid, true)
    assert.equal(await db.session.count({ where: { userId: user.id } }), 0)
    const login = await participant()
    assert.equal(login.body.user.isAdmin, false)
    assert.equal((await call('/auth/me', undefined, login.body.accessToken)).status, 200)
    assert.equal((await db.qrCredential.findFirst()).tokenHash, digest(qr))
  })
  it('rejeita QR inexistente e permite login sem cadastro de navegador', async () => {
    assert.equal((await call('/auth/qr/login', { token: token() }, null)).status, 401)
    assert.equal((await call('/auth/qr/login', { token: qr }, null, '')).status, 201)
    const login = await participant()
    assert.equal((await call('/auth/me', undefined, login.body.accessToken, '')).status, 200)
  })
  it('QR revogado e regenerado invalidam sessões anteriores imediatamente', async () => {
    const login = await participant()
    const renewed = await call(`/admin/users/${user.id}/qrcode/regenerate`, {})
    assert.equal((await call('/auth/me', undefined, login.body.accessToken)).status, 401)
    assert.equal((await call('/auth/qr/login', { token: qr }, null)).status, 401)
    await participant(renewed.body.token)
    await call(`/admin/users/${user.id}/qrcode/revoke`, {})
    assert.equal((await call('/auth/qr/login', { token: renewed.body.token }, null)).status, 401)
  })
  it('usuário bloqueado não mantêm acesso', async () => {
    const login = await participant()
    await call(`/admin/users/${user.id}/status`, { status: 'BLOCKED' }, adminToken, '', 'PATCH')
    assert.equal((await call('/auth/me', undefined, login.body.accessToken)).status, 401)
    assert.equal((await call('/auth/qr/login', { token: qr }, null)).status, 401)
    assert.equal((await db.session.findFirst({ where: { userId: user.id } })).revokedAt instanceof Date, true)
  })
  it('rotas administrativas e resultados rejeitam participante e anônimo', async () => {
    const login = await participant()
    for (const path of ['/admin/users', '/admin/auth/me', `/votes/results/${category.id}`]) {
      assert.equal((await call(path, undefined, null)).status, 401)
      assert.equal((await call(path, undefined, login.body.accessToken)).status, 403)
    }
    assert.equal((await call('/votes', { categoryId: category.id, votedUserId: candidate.id }, adminToken)).status, 403)
  })
  it('refresh rotaciona e reutilização revoga toda a sessão', async () => {
    const login = await participant()
    const cookies = login.cookies
    const refresh = await call('/auth/refresh', {}, null, cookies)
    assert.equal(refresh.status, 201)
    assert.notEqual(refresh.cookies, login.cookies)
    assert.equal((await call('/auth/refresh', {}, null, cookies)).status, 401)
    assert.equal((await call('/auth/me', undefined, refresh.body.accessToken)).status, 401)
  })
  it('sessão expirada, JWT expirado e logout são rejeitados', async () => {
    const login = await participant()
    const session = await db.session.findFirst({ where: { userId: user.id } })
    const jwt = new JwtService({ secret: process.env.JWT_SECRET })
    const expired = jwt.sign({ sid: session.id }, { expiresIn: -1, audience: 'campvote', issuer: 'campvote' })
    assert.equal((await call('/auth/me', undefined, expired)).status, 401)
    await db.session.update({ where: { id: session.id }, data: { expiresAt: new Date(0) } })
    assert.equal((await call('/auth/me', undefined, login.body.accessToken)).status, 401)
    const fresh = await participant()
    assert.equal((await call('/auth/logout', {}, fresh.body.accessToken)).status, 201)
    assert.equal((await call('/auth/me', undefined, fresh.body.accessToken)).status, 401)
  })
  it('transação impede dois votos concorrentes e payload não pode forjar eleitor', async () => {
    const login = await participant(), access = login.body.accessToken
    const body = { categoryId: category.id, votedUserId: candidate.id }
    assert.equal((await call('/votes', { ...body, voterId: candidate.id }, access)).status, 400)
    const responses = await Promise.all([call('/votes', body, access), call('/votes', body, access)])
    assert.deepEqual(responses.map(r => r.status).sort(), [201, 409])
    assert.equal(await db.vote.count(), 1)
    assert.equal(responses.find(r => r.status === 201).body.votedUserId, undefined)
    const results = await call(`/votes/results/${category.id}`)
    assert.equal(results.body[0].count, 1); assert.equal(results.body[0].voterId, undefined)
  })
  it('autovoto, inelegibilidade e categoria fechada são verificados no servidor', async () => {
    const login = await participant(), access = login.body.accessToken
    assert.equal((await call('/votes', { categoryId: category.id, votedUserId: user.id }, access)).status, 400)
    await call(`/admin/users/${candidate.id}/eligibility/${category.id}`, { eligible: false }, adminToken, '', 'PATCH')
    assert.equal((await call('/votes', { categoryId: category.id, votedUserId: candidate.id }, access)).status, 400)
    await call(`/admin/users/${candidate.id}/eligibility/${category.id}`, { eligible: true }, adminToken, '', 'PATCH')
    await call(`/admin/categories/${category.id}/toggle-voting`, {})
    assert.equal((await call('/votes', { categoryId: category.id, votedUserId: candidate.id }, access)).status, 400)
  })
  it('participantes diferentes votam no mesmo navegador', async () => {
    const login = await participant()
    assert.equal((await call('/votes', { categoryId: category.id, votedUserId: candidate.id }, login.body.accessToken)).status, 201)
    const candidateQr = (await call(`/admin/users/${candidate.id}/qrcode`, {})).body.token
    const other = await participant(candidateQr)
    assert.equal((await call('/votes', { categoryId: category.id, votedUserId: user.id }, other.body.accessToken)).status, 201)
  })
  it('exclusão lógica preserva votos e resultados', async () => {
    const login = await participant()
    await call('/votes', { categoryId: category.id, votedUserId: candidate.id }, login.body.accessToken)
    assert.equal((await call(`/admin/users/${candidate.id}`, undefined, adminToken, '', 'DELETE')).status, 200)
    assert.equal(await db.vote.count(), 1)
    assert.equal((await call(`/votes/results/${category.id}`)).body[0].userName, candidate.name)
  })
  it('CSRF e escalada de privilégio são rejeitados', async () => {
    const response = await fetch(base + '/api/admin/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' }, body: JSON.stringify({ email: admin.email, password: adminPassword }) })
    assert.equal(response.status, 403)
    assert.equal((await call('/admin/users', { name: 'Intruso', birthDate: '2000-01-01', isAdmin: true })).status, 400)
    assert.equal((await call('/admin/auth/register', { email: admin.email, password: token() }, null)).status, 404)
  })
  it('limites de tentativas persistem por identidade', async () => {
    const key = digest('admin:' + admin.email)
    await db.authRate.upsert({ where: { key }, create: { key, attempts: 20, expiresAt: new Date(Date.now() + 60000) }, update: { attempts: 20 } })
    assert.equal((await call('/admin/auth/login', { email: admin.email, password: adminPassword }, null)).status, 429)
  })
  it('importação é atômica e reset exige reautenticação', async () => {
    const imported = await call('/setup/import-participants', { participants: [{ name: 'Novo', birthDate: '2000-01-01' }, { name: user.name, birthDate: user.birthDate }] })
    assert.equal(imported.status, 409)
    assert.equal(await db.user.count(), 2)
    assert.equal((await call('/setup/reset', { password: token(), confirmation: 'RESETAR' })).status, 401)
    assert.equal(await db.user.count(), 2)
    assert.equal((await call('/setup/reset', { password: adminPassword, confirmation: 'RESETAR' })).status, 201)
    assert.equal(await db.user.count(), 0)
    assert.equal(await db.administrator.count(), 1)
  })
  it('banco impede alteração de voto e segunda credencial ativa', async () => {
    const login = await participant()
    await call('/votes', { categoryId: category.id, votedUserId: candidate.id }, login.body.accessToken)
    const vote = await db.vote.findFirst()
    await assert.rejects(db.vote.update({ where: { id: vote.id }, data: { voteHash: digest(token()) } }))
    await assert.rejects(db.qrCredential.create({ data: { userId: user.id, tokenHash: digest(token()) } }))
    assert.equal(await db.qrCredential.count({ where: { userId: user.id, revokedAt: null } }), 1)
  })
  it('refresh simultâneo não cria duas renovações válidas', async () => {
    const login = await participant()
    const cookies = login.cookies
    const results = await Promise.all([call('/auth/refresh', {}, null, cookies), call('/auth/refresh', {}, null, cookies)])
    assert.deepEqual(results.map(r => r.status).sort(), [201, 401])
    assert.equal((await call('/auth/me', undefined, results.find(r => r.status === 201).body.accessToken)).status, 401)
  })
})
