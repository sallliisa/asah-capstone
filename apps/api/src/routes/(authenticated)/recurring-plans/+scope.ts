import { defaultTaskTarget } from '../activities/schema'
import { users } from '../users/users.table'
import { defineScope } from '@southneuhof/sprindle'
import { getDb } from '../../../db'
import { rooms } from '../rooms/rooms.table'
import { activityCategories } from '../activity-categories/activity-categories.table'
import { recurringPlan } from './recurring-plans.entity'
import { recurringPlanPublicSchema } from './schema'

async function readLabels() {
  const [roomRows, categoryRows, tenantRows] = await Promise.all([
    getDb().select({ id: rooms.id, name: rooms.roomCode }).from(rooms),
    getDb().select({ id: activityCategories.id, name: activityCategories.name }).from(activityCategories),
    getDb().select({ id: users.id, name: users.name }).from(users),
  ])
  return { tenants: new Map(tenantRows.map((row) => [row.id, row.name])), rooms: new Map(roomRows.map((row) => [row.id, row.name])), categories: new Map(categoryRows.map((row) => [row.id, row.name])) }
}

export default defineScope({
  entity: recurringPlan,
  context: () => {
    let labels: ReturnType<typeof readLabels> | undefined
    return { planLabels: () => labels ??= readLabels() }
  },
  enrich: {
    schema: recurringPlanPublicSchema,
    run: async (record, { context }) => {
      const labels = await context.planLabels()
      return recurringPlanPublicSchema.parse({ ...record, effectiveTaskTarget: record.taskTarget ?? defaultTaskTarget(record), tenantName: record.tenantId ? labels.tenants.get(record.tenantId) ?? null : null, roomName: record.roomId ? labels.rooms.get(record.roomId) ?? null : null, categoryName: labels.categories.get(record.categoryId) })
    },
  },
})
