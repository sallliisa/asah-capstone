import { afterAll, expect, it, vi } from 'vitest'
import { eq, inArray } from 'drizzle-orm'
import { app } from '../../../app'
import { closeDb, getDb } from '../../../db'
import { invalidateIdentityCache } from '../../../authorization/identity-cache'
import { createSystemSession } from '../../../testing/session'
import { roleAssignments, roles } from '../roles/roles.table'
import { cloudflareSession } from './cloudflare-session'

vi.mock('./cloudflare-session', () => ({ cloudflareSession: vi.fn().mockResolvedValue({ url: 'https://os.example.invalid', session: { token: 'native-owner-token', accountId: 'native-owner' } }) }))

const assignmentUserIds: string[] = []
const createdRoleIds: string[] = []

async function assignRoleCode(userId: string, roleCode: string, name: string) {
  const db = getDb()
  let role = (await db.select({ id: roles.id }).from(roles).where(eq(roles.roleCode, roleCode)).limit(1))[0]
  if (!role) {
    const id = `test-role-${roleCode}-${crypto.randomUUID()}`
    await db.insert(roles).values({ id, roleCode, name, active: true })
    createdRoleIds.push(id)
    role = { id }
  }
  await db.insert(roleAssignments).values({ userId, roleId: role.id, active: true })
  assignmentUserIds.push(userId)
  invalidateIdentityCache()
}

afterAll(async () => {
  const db = getDb()
  if (assignmentUserIds.length) await db.delete(roleAssignments).where(inArray(roleAssignments.userId, assignmentUserIds))
  if (createdRoleIds.length) await db.delete(roles).where(inArray(roles.id, createdRoleIds))
  await closeDb()
})

it('grants Pi sessions to owner and developer roles regardless of account email and rejects lower roles', async () => {
  const developer = await createSystemSession([], 'pi-developer')
  const owner = await createSystemSession([], 'pi-owner')
  const other = await createSystemSession(['view-users', 'view-activities'], 'pi-other')
  await assignRoleCode(developer.userId, 'developer', 'Developer')
  await assignRoleCode(owner.userId, 'owner', 'Owner')

  const request = (cookie?: string) => app.request('/pi/session', { method: 'POST', headers: cookie ? { cookie } : {} })
  expect((await request()).status).toBe(401)
  expect((await request(other.cookie)).status).toBe(403)
  expect(cloudflareSession).not.toHaveBeenCalled()

  const ownerResponse = await request(owner.cookie)
  expect(ownerResponse.status).toBe(200)
  expect(ownerResponse.headers.get('Cache-Control')).toBe('no-store')

  const developerResponse = await request(developer.cookie)
  expect(developerResponse.status).toBe(200)
  expect(developerResponse.headers.get('Cache-Control')).toBe('no-store')
})
