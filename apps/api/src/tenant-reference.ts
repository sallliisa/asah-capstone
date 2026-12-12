import { z } from 'zod/v4'
import { and, asc, eq, or, sql, type SQLWrapper } from 'drizzle-orm'
import { getDb } from './db'
import { roleAssignments, roles } from './routes/(authenticated)/roles/roles.table'
import { activities } from './routes/(authenticated)/activities/activities.table'
import { recurringPlans } from './routes/(authenticated)/recurring-plans/recurring-plans.table'
import { users } from './routes/(authenticated)/users/users.table'

export function tenantIsCurrent(tenantId: SQLWrapper) {
  return sql`not exists (select 1 from ${users} where ${users.id} = ${tenantId} and ${users.statusCode} = 'non_active')`
}

export const hasTenantHistory = or(
  sql`exists (select 1 from ${roleAssignments} join ${roles} on ${roles.id} = ${roleAssignments.roleId} where ${roleAssignments.userId} = ${users.id} and ${roles.roleCode} = 'occupant')`,
  sql`exists (select 1 from ${activities} where ${activities.tenantId} = ${users.id})`,
  sql`exists (select 1 from ${recurringPlans} where ${recurringPlans.tenantId} = ${users.id})`,
)

export function readTenants(id?: string) {
  return getDb().select({ id: users.id, name: users.name }).from(users)
    .where(and(hasTenantHistory, id ? eq(users.id, id) : undefined))
    .orderBy(asc(users.name))
}

export async function validateTenant(value: unknown) {
  const parsed = z.string().min(1).nullish().safeParse(value)
  if (!parsed.success) return { path: ['tenantId'], message: 'Select an existing tenant.' }
  const id = parsed.data
  if (id && !(await readTenants(id)).length) return { path: ['tenantId'], message: 'Select an existing tenant.' }
}
