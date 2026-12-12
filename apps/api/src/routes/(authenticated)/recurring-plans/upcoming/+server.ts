import { listMetaSchema, defineRoute } from '@southneuhof/sprindle'
import { and, eq, lte } from 'drizzle-orm'
import { z } from 'zod/v4'
import { getDb } from '../../../../db'
import { tenantIsCurrent } from '../../../../tenant-reference'
import { users } from '../../users/users.table'
import { requirePermission } from '../../../../identity'
import { activityCategories } from '../../activity-categories/activity-categories.table'
import { addCalendarDays, businessDate } from '../../activities/dates'
import { rooms } from '../../rooms/rooms.table'
import { occurrenceDate } from '../generate'
import { recurringPlans } from '../recurring-plans.table'
import { recurringPlanSelectSchema, upcomingPlanSchema } from '../schema'

export const GET = defineRoute({
  ...requirePermission('view-recurring-plans'),
  response: z.object({ data: z.array(upcomingPlanSchema), meta: listMetaSchema }),
  action: async () => {
    const today = businessDate()
    const through = addCalendarDays(today, 6)
    const rows = await getDb().select({ plan: recurringPlans, roomName: rooms.roomCode, tenantName: users.name, categoryName: activityCategories.name }).from(recurringPlans)
      .innerJoin(activityCategories, eq(recurringPlans.categoryId, activityCategories.id)).leftJoin(rooms, eq(recurringPlans.roomId, rooms.id))
      .leftJoin(users, eq(recurringPlans.tenantId, users.id))
      .where(and(eq(recurringPlans.active, true), tenantIsCurrent(recurringPlans.tenantId), lte(recurringPlans.nextOccurrenceDate, through)))
    const upcoming: z.output<typeof upcomingPlanSchema>[] = []
    for (const row of rows) {
      const plan = recurringPlanSelectSchema.parse(row.plan)
      if (plan.nextOccurrenceDate > through) continue
      const start = new Date(`${plan.startDate}T00:00:00.000Z`)
      const current = new Date(`${today}T00:00:00.000Z`)
      const elapsed = plan.intervalUnit === 'month'
        ? (current.getUTCFullYear() - start.getUTCFullYear()) * 12 + current.getUTCMonth() - start.getUTCMonth()
        : Math.floor((current.getTime() - start.getTime()) / 86400000) / (plan.intervalUnit === 'week' ? 7 : 1)
      let index = Math.max(plan.occurrenceIndex, Math.floor(elapsed / plan.intervalCount), 0)
      let expectedDate = occurrenceDate(plan.startDate, plan.intervalCount, plan.intervalUnit, index)
      while (expectedDate < today) {
        index += 1
        expectedDate = occurrenceDate(plan.startDate, plan.intervalCount, plan.intervalUnit, index)
      }
      while (expectedDate <= through) {
        upcoming.push(upcomingPlanSchema.parse({ planId: plan.id, name: plan.name, roomName: row.roomName, tenantName: row.tenantName, categoryName: row.categoryName, expectedDate, financialKind: plan.financialKind, amount: plan.amount }))
        index += 1
        expectedDate = occurrenceDate(plan.startDate, plan.intervalCount, plan.intervalUnit, index)
      }
    }
    upcoming.sort((a, b) => a.expectedDate.localeCompare(b.expectedDate) || a.planId.localeCompare(b.planId))
    return { data: upcoming.slice(0, 8), meta: { page: 1, pageSize: 8, total: upcoming.length } }
  },
})
