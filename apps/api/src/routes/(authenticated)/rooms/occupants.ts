import { and, asc, eq, ne } from 'drizzle-orm'
import { getDb } from '../../../db'
import { roleAssignments, roles } from '../roles/roles.table'
import { users } from '../users/users.table'

export function readOccupants(id?: string) {
  return getDb().selectDistinct({ id: users.id, name: users.name }).from(users)
    .innerJoin(roleAssignments, eq(roleAssignments.userId, users.id))
    .innerJoin(roles, eq(roles.id, roleAssignments.roleId))
    .where(and(eq(roles.roleCode, 'occupant'), eq(roles.active, true), eq(roleAssignments.active, true), ne(users.statusCode, 'non_active'), id ? eq(users.id, id) : undefined))
    .orderBy(asc(users.name))
}
