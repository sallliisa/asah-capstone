import { forbidden } from '@southneuhof/sprindle'
import type { RequestArgs } from '@southneuhof/sprindle'
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm'
import { getDb } from '../../../db'
import { requireOrgIdentity } from '../../../identity'
import { roleAssignments, roles } from '../roles/roles.table'
import { users } from '../users/users.table'

const ROLE_RANK = {
  developer: 2,
  owner: 1,
} as const

type RankedRole = keyof typeof ROLE_RANK

export function roleRank(roleCode: string): number {
  return ROLE_RANK[roleCode.trim().toLowerCase() as RankedRole] ?? 0
}

export function hasRoleAtLeast(roleCodes: readonly string[], minimum: RankedRole): boolean {
  const required = ROLE_RANK[minimum]
  return roleCodes.some((code) => roleRank(code) >= required)
}

export async function piOwnerId() {
  const rank = sql<number>`case lower(${roles.roleCode}) when 'developer' then 2 when 'owner' then 1 else 0 end`
  const eligible = (
    await getDb()
      .select({ id: users.id })
      .from(users)
      .innerJoin(roleAssignments, and(eq(roleAssignments.userId, users.id), eq(roleAssignments.active, true)))
      .innerJoin(roles, and(eq(roles.id, roleAssignments.roleId), eq(roles.active, true)))
      .where(and(eq(users.statusCode, 'active'), inArray(sql`lower(${roles.roleCode})`, ['developer', 'owner'])))
      .orderBy(desc(rank), asc(users.createdAt), asc(users.id))
      .limit(1)
  )[0]
  return eligible?.id ?? null
}

export async function requirePiOwner(args: Pick<RequestArgs, 'c' | 'identity'>) {
  const actor = await requireOrgIdentity(args)
  if (!hasRoleAtLeast(actor.roleCodes, 'owner')) throw forbidden('Pi is available to owner and higher roles.')
  return actor
}
