import { update } from '@southneuhof/sprindle'
import { and, eq, type SQL } from 'drizzle-orm'
import { invalidateIdentityCache } from '../../../../../authorization/identity-cache'
import { getDb } from '../../../../../db'
import { requirePermission } from '../../../../../identity'
import { sessions } from '../../../../auth/auth.table'
import { recurringPlans } from '../../../recurring-plans/recurring-plans.table'
import { rooms } from '../../../rooms/rooms.table'
import { users } from '../../users.table'
import type { Scope } from './$types'

export const PATCH = update<Scope>({
  ...requirePermission('update-users'),
  run: async ({ state }) => {
    const { id, input, values } = state
    const where = and(eq(users.id, id), ...state.where as SQL[])
    const updated = await getDb().transaction(async (tx) => {
      const [found] = await tx.select({ statusCode: users.statusCode }).from(users).where(where).limit(1).for('update')
      if (!found) return undefined
      const [saved] = await tx.update(users).set({ ...input, ...values }).where(where).returning()
      const movedOut = input.statusCode === 'non_active'
      if (movedOut || (found.statusCode === 'active' && saved.statusCode !== 'active')) {
        await tx.delete(sessions).where(eq(sessions.userId, id))
      }
      if (movedOut) {
        await tx.update(rooms).set({ occupantId: null }).where(eq(rooms.occupantId, id))
        await tx.update(recurringPlans).set({ active: false }).where(and(eq(recurringPlans.tenantId, id), eq(recurringPlans.active, true)))
      }
      return saved
    })
    invalidateIdentityCache(id)
    return updated
  },
})
