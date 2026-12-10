import { update } from '@southneuhof/sprindle'
import { and, eq } from 'drizzle-orm'
import { getDb } from '../../../../../db'
import { requirePermission } from '../../../../../identity'
import { sessions } from '../../../../auth/auth.entity'
import { recurringPlans } from '../../../recurring-plans/recurring-plans.table'
import { rooms } from '../../../rooms/rooms.table'
import { userSelectSchema } from '../../schema'
import { users } from '../../users.table'

export const PATCH = update({
  authorize: requirePermission('update-users'),
  run: async ({ state }) => {
    const id = state.id
    const values = { ...state.input, ...(state.values ?? {}) }
    const updated = await getDb().transaction(async (tx) => {
      const [found] = await tx.select().from(users).where(eq(users.id, id)).for('update')
      if (!found) return undefined
      const [saved] = await tx.update(users).set(values).where(eq(users.id, id)).returning()
      if ((found.statusCode === 'active' && saved.statusCode !== 'active') || values.statusCode === 'non_active') {
        await tx.delete(sessions).where(eq(sessions.userId, id))
      }
      if (values.statusCode === 'non_active') {
        await tx.update(rooms).set({ occupantId: null }).where(eq(rooms.occupantId, id))
        await tx.update(recurringPlans).set({ active: false }).where(and(eq(recurringPlans.tenantId, id), eq(recurringPlans.active, true)))
      }
      return saved
    })
    return updated ? userSelectSchema.parse(updated) : undefined
  },
})
