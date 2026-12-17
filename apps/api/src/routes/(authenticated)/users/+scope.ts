import { and, eq, exists, lt, ne, notExists } from 'drizzle-orm'
import { getDb } from '../../../db'
import { hasTenantHistory } from '../../../tenant-reference'
import { activities } from '../activities/activities.table'
import { businessDate } from '../activities/dates'
import { activityDueDate } from '../activities/query'
import { defineScope, listQuery } from '@southneuhof/sprindle'
import { projectImage } from '../../../storage/assets'
import { roleAssignments, roles } from '../roles/roles.table'
import { user } from './users.entity'
import { userPublicSchema, usersFilterSchema } from './schema'
import { users } from './users.table'

const query = listQuery(usersFilterSchema.shape)

function listWhere({ rent, accountType, roleId }: ReturnType<typeof query.parse>) {
  const matchingRent = rent ? getDb().select({ id: activities.id }).from(activities).where(and(
    eq(activities.tenantId, users.id),
    eq(activities.categoryId, 'activity-category-room-rent'),
    eq(activities.financialKind, 'income'),
    ne(activities.workStatus, 'cancelled'),
    eq(activities.paymentStatus, rent === 'paid-late' ? 'settled' : 'draft'),
    rent === 'overdue' ? lt(activityDueDate, businessDate()) : undefined,
    rent === 'paid-late' ? lt(activityDueDate, activities.paymentDate) : undefined,
  )) : undefined
  const matchingRole = roleId
    ? getDb()
        .select({ id: roleAssignments.id })
        .from(roleAssignments)
        .innerJoin(roles, and(eq(roles.id, roleAssignments.roleId), eq(roles.active, true)))
        .where(and(eq(roleAssignments.userId, users.id), eq(roleAssignments.roleId, roleId), eq(roleAssignments.active, true)))
    : undefined
  return and(
    accountType || rent ? hasTenantHistory : undefined,
    matchingRent ? (rent === 'no-unpaid' ? notExists(matchingRent) : exists(matchingRent)) : undefined,
    matchingRole ? exists(matchingRole) : undefined,
  )
}

export default defineScope({
  entity: user,
  read: { query, listWhere, searchColumns: [users.name, users.email], defaultSort: { column: users.name, order: 'asc' } },
  enrich: { schema: userPublicSchema, run: projectImage },
})
