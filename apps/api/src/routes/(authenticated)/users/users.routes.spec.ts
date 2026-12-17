import { afterAll, describe, expect, it } from 'vitest'
import { hashPassword } from 'better-auth/crypto'
import { eq, inArray } from 'drizzle-orm'
import { app } from '../../../app'
import { closeDb, getDb } from '../../../db'
import { createSystemSession } from '../../../testing/session'
import { accounts, sessions } from '../../auth/auth.table'
import { getAuth } from '../../auth/auth'
import { permissions } from '../permissions/permissions.table'
import { rolePermissions, roles, roleAssignments } from '../roles/roles.table'
import { tenantDetectorPredictions, tenantDetectorState } from '../tenant-detector/tenant-detector.table'
import { users } from './users.table'

function id(prefix: string) {
  return `user-create-test-${prefix}-${crypto.randomUUID()}`
}

async function session(withPermission: boolean, permissionCodes = ['create-users']) {
  const db = getDb()
  const userId = id(withPermission ? 'admin' : 'limited')
  const email = `${userId}@example.invalid`
  await db.insert(users).values({ id: userId, name: 'Test User', email })
  await db.insert(accounts).values({
    id: id('account'),
    accountId: userId,
    providerId: 'credential',
    userId,
    password: await hashPassword('test-password'),
  })
  let roleId: string | undefined
  if (withPermission) {
    roleId = id('role')
    await db.insert(roles).values({ id: roleId, roleCode: id('role-code'), name: 'Test Role' })
    for (const permissionCode of permissionCodes) {
      await db.insert(permissions).values({ id: `permission-${permissionCode}-${crypto.randomUUID()}`, permissionCode, name: permissionCode }).onConflictDoNothing()
      const permission = await db.select({ id: permissions.id }).from(permissions).where(eq(permissions.permissionCode, permissionCode)).limit(1)
      await db.insert(rolePermissions).values({ roleId, permissionId: permission[0]!.id })
    }
    await db.insert(roleAssignments).values({ userId, roleId })
  }
  const signedIn = await getAuth().api.signInEmail({ body: { email, password: 'test-password' }, returnHeaders: true })
  return { cookie: signedIn.headers.get('set-cookie')?.split(';')[0] ?? '', email, roleId, userId }
}

function request(body: unknown, cookie = '') {
  return app.request('/users/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body),
  })
}

describe('user credential creation route', () => {
  afterAll(() => closeDb())

  it('only includes the current saved tenant grade for users who can read assessments', async () => {
    const viewer = await session(true, ['list-users', 'view-users', 'view-activities'])
    const listOnly = await session(true, ['list-users', 'view-users'])
    const noUserDetail = await session(true, ['list-users', 'view-activities'])
    const tenantId = viewer.userId
    const currentId = id('current-assessment')
    const prediction = { tenantId, asOfDate: '2026-11-24', modelVersion: 'test-model', featureVersion: 'tenant-v1', sourceRevision: 1, input: {}, result: {} }
    const db = getDb()
    try {
      await db.insert(tenantDetectorPredictions).values([
        { ...prediction, id: currentId, inputHash: currentId, grade: 'B' },
        { ...prediction, id: id('history'), inputHash: 'other', grade: 'C' },
      ])
      await db.insert(tenantDetectorState).values({ tenantId, latestPredictionId: currentId, pending: false })
      const read = async (cookie: string) => {
        const response = await app.request(`/users/list?id=${tenantId}`, { headers: { Cookie: cookie } })
        expect(response.status).toBe(200)
        const { data } = await response.json()
        expect(data).toHaveLength(1)
        return data[0]
      }
      expect(await read(viewer.cookie)).toMatchObject({ id: tenantId, tenantAttentionGrade: 'B' })
      expect(await read(listOnly.cookie)).not.toHaveProperty('tenantAttentionGrade')
      expect(await read(noUserDetail.cookie)).not.toHaveProperty('tenantAttentionGrade')
    } finally {
      await db.delete(tenantDetectorState).where(eq(tenantDetectorState.tenantId, tenantId))
      await db.delete(tenantDetectorPredictions).where(eq(tenantDetectorPredictions.tenantId, tenantId))
    }
  })

  it('creates a user with a valid credential payload', async () => {
    const sessionState = await session(true)
    const secondRoleId = id('second-role')
    await getDb().insert(roles).values({ id: secondRoleId, roleCode: id('second-role-code'), name: 'Second Role' })
    const response = await request({ name: 'Created User', email: `${id('created')}@example.invalid`, password: 'password-123', roleIds: [sessionState.roleId!, secondRoleId] }, sessionState.cookie)

    expect(response.status).toBe(201)
    const user = (await response.json()).data
    expect(user).toMatchObject({ name: 'Created User' })
    expect(await getDb().select({ roleId: roleAssignments.roleId }).from(roleAssignments).where(eq(roleAssignments.userId, user.id))).toHaveLength(2)
  })

  it('rejects duplicate emails', async () => {
    const sessionState = await session(true)
    const email = `${id('duplicate')}@example.invalid`
    const first = { name: 'First User', email, password: 'password-123', roleIds: [sessionState.roleId!] }
    expect((await request(first, sessionState.cookie)).status).toBe(201)

    const second = await request({ ...first, name: 'Second User' }, sessionState.cookie)
    expect(second.status).toBe(409)
  })

  it('requires create-users permission', async () => {
    expect((await request({})).status).toBe(401)
    expect((await request({}, (await session(false)).cookie)).status).toBe(403)
  })

  it('rejects duplicate, missing, and inactive initial roles before account creation', async () => {
    const sessionState = await session(true)
    const inactiveRoleId = id('inactive-role')
    await getDb().insert(roles).values([
      { id: inactiveRoleId, roleCode: id('inactive-role-code'), name: 'Inactive Role', active: false },
    ])
    const cases = [
      { roleIds: [sessionState.roleId!, sessionState.roleId!], status: 400 },
      { roleIds: [id('missing-role')], status: 422 },
      { roleIds: [inactiveRoleId], status: 422 },
    ]
    for (const testCase of cases) {
      const email = `${id('rejected')}@example.invalid`
      const response = await request({ name: 'Rejected User', email, password: 'password-123', roleIds: testCase.roleIds }, sessionState.cookie)
      expect(response.status).toBe(testCase.status)
      expect(await getDb().select({ id: users.id }).from(users).where(eq(users.email, email))).toHaveLength(0)
    }
  })

  it('rejects invalid status codes without changing the user', async () => {
    const sessionState = await session(true, ['create-users', 'update-users'])
    const response = await app.request(`/users/update/${sessionState.userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: sessionState.cookie },
      body: JSON.stringify({ statusCode: 'inactive' }),
    })

    expect(response.status).toBe(400)
    expect((await getDb().select({ statusCode: users.statusCode }).from(users).where(eq(users.id, sessionState.userId))).at(0)?.statusCode).toBe('active')
  })

  it('deletes sessions when an active user is disabled', async () => {
    const sessionState = await session(true, ['create-users', 'update-users'])
    const second = await getAuth().api.signInEmail({
      body: { email: sessionState.email, password: 'test-password' },
      returnHeaders: true,
    })
    const secondCookie = second.headers.get('set-cookie')?.split(';')[0] ?? ''
    expect((await app.request('/me', { headers: { Cookie: sessionState.cookie } })).status).toBe(200)
    const fileRequest = () => app.request('/files/object', { headers: { Cookie: secondCookie } })
    expect((await fileRequest()).status).toBe(400)
    const before = await getDb().select({ id: sessions.id }).from(sessions).where(eq(sessions.userId, sessionState.userId))
    expect(before).toHaveLength(2)
    const response = await app.request(`/users/update/${sessionState.userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: sessionState.cookie },
      body: JSON.stringify({ statusCode: 'non_active' }),
    })
    expect(response.status).toBe(200)
    expect(await getDb().select({ id: sessions.id }).from(sessions).where(eq(sessions.userId, sessionState.userId))).toHaveLength(0)
    expect((await app.request('/me', { headers: { Cookie: sessionState.cookie } })).status).toBe(401)
    expect((await fileRequest()).status).toBe(401)
  })

  it('paginates users that match the name or email search and status filter', async () => {
    const { cookie } = await createSystemSession(['list-users'], 'user-list')
    const term = id('search')
    const rows = [
      { id: id('email-match'), name: 'B User', email: `${term}@example.invalid`, statusCode: 'active' },
      { id: id('name-match'), name: `A ${term}`, email: `${id('email')}@example.invalid`, statusCode: 'active' },
      { id: id('inactive'), name: `A ${term}`, email: `${id('email')}@example.invalid`, statusCode: 'non_active' },
      { id: term, name: 'Unmatched User', email: `${id('email')}@example.invalid`, statusCode: 'active' },
    ] as const
    await getDb().insert(users).values([...rows])
    try {
      const list = (page: number, order = 'asc') => app.request(`/users/list?search=${term}&statusCode=active&pageSize=1&page=${page}&order=${order}`, { headers: { Cookie: cookie } })
      const first = await list(1)
      const second = await list(2)
      expect(first.status).toBe(200)
      expect(second.status).toBe(200)
      expect(await first.json()).toMatchObject({ data: [{ id: rows[1].id }], meta: { page: 1, pageSize: 1, total: 2 } })
      expect(await second.json()).toMatchObject({ data: [{ id: rows[0].id }], meta: { page: 2, pageSize: 1, total: 2 } })
      const descending = await list(1, 'desc')
      expect(descending.status).toBe(200)
      expect(await descending.json()).toMatchObject({ data: [{ id: rows[0].id }], meta: { page: 1, pageSize: 1, total: 2 } })
    } finally {
      await getDb().delete(users).where(inArray(users.id, rows.map((row) => row.id)))
    }
  })

  it('filters users by active role assignment', async () => {
    const { cookie } = await createSystemSession(['list-users'], 'user-role-filter')
    const roleId = id('filter-role')
    const activeUserId = id('role-active')
    const inactiveAssignmentUserId = id('role-inactive')
    const otherUserId = id('role-other')
    const db = getDb()
    await db.insert(roles).values({ id: roleId, roleCode: roleId, name: 'Filter Role', active: true })
    await db.insert(users).values([
      { id: activeUserId, name: 'Assigned Active', email: `${activeUserId}@example.invalid`, statusCode: 'active' },
      { id: inactiveAssignmentUserId, name: 'Assigned Inactive', email: `${inactiveAssignmentUserId}@example.invalid`, statusCode: 'active' },
      { id: otherUserId, name: 'Unassigned', email: `${otherUserId}@example.invalid`, statusCode: 'active' },
    ])
    await db.insert(roleAssignments).values([
      { userId: activeUserId, roleId, active: true },
      { userId: inactiveAssignmentUserId, roleId, active: false },
    ])
    try {
      const response = await app.request(`/users/list?roleId=${roleId}`, { headers: { Cookie: cookie } })
      expect(response.status).toBe(200)
      expect(await response.json()).toMatchObject({ data: [{ id: activeUserId }], meta: { total: 1 } })
    } finally {
      await db.delete(roleAssignments).where(eq(roleAssignments.roleId, roleId))
      await db.delete(users).where(inArray(users.id, [activeUserId, inactiveAssignmentUserId, otherUserId]))
      await db.delete(roles).where(eq(roles.id, roleId))
    }
  })
})
