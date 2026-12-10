import { and, asc, eq, lte, sql } from 'drizzle-orm'
import { z } from 'zod/v4'
import { getDb, type Tx } from '../../../db'
import { tenantIsCurrent } from '../../../tenant-reference'
import { activities } from '../activities/activities.table'
import { addCalendarDays, businessDate } from '../activities/dates'
import { defaultTaskTarget } from '../activities/schema'
import { queueActivityNotifications } from '../notifications/deliver'
import { notificationOwnerId } from '../notifications/owner'
import { recurringPlans } from './recurring-plans.table'
import { intervalUnitSchema, recurringPlanSelectSchema } from './schema'

export function occurrenceDate(startDate: string, intervalCount: number, intervalUnit: z.output<typeof intervalUnitSchema>, index: number): string {
  const date = new Date(`${startDate}T00:00:00.000Z`)
  if (intervalUnit === 'month') {
    const day = date.getUTCDate()
    date.setUTCDate(1)
    date.setUTCMonth(date.getUTCMonth() + intervalCount * index)
    const end = new Date(date)
    end.setUTCMonth(end.getUTCMonth() + 1, 0)
    date.setUTCDate(Math.min(day, end.getUTCDate()))
  } else date.setUTCDate(date.getUTCDate() + intervalCount * index * (intervalUnit === 'week' ? 7 : 1))
  return z.iso.date().parse(date.toISOString().slice(0, 10))
}

export async function generatePlanOccurrences(tx: Tx, plan: z.output<typeof recurringPlanSelectSchema>, asOfDate: string, recipientId: string | null) {
  const through = addCalendarDays(asOfDate, plan.leadDays)
  let index = plan.occurrenceIndex
  let scheduledDate = plan.nextOccurrenceDate
  const tasks: { id: string; name: string; dueDate: string }[] = []
  for (let step = 0; step < 100 && scheduledDate <= through; step += 1) {
    const inserted = await tx.insert(activities).values({
      name: plan.name,
      description: plan.description,
      roomId: plan.roomId,
      tenantId: plan.tenantId,
      workStatus: 'planned',
      financialKind: plan.financialKind,
      categoryId: plan.categoryId,
      amount: plan.amount,
      paymentStatus: plan.financialKind === 'none' ? null : 'draft',
      recurringPlanId: plan.id,
      occurrenceDate: scheduledDate,
      dueDate: scheduledDate,
      taskTarget: plan.taskTarget ?? defaultTaskTarget(plan),
      createdByUserId: plan.createdByUserId,
      updatedByUserId: plan.updatedByUserId,
    }).onConflictDoNothing({ target: [activities.recurringPlanId, activities.occurrenceDate] }).returning({ id: activities.id })
    if (inserted.length) tasks.push({ id: inserted[0].id, name: plan.name, dueDate: scheduledDate })
    index += 1
    scheduledDate = occurrenceDate(plan.startDate, plan.intervalCount, plan.intervalUnit, index)
  }
  if (recipientId) await queueActivityNotifications(tx, recipientId, tasks)
  return { count: tasks.length, occurrenceIndex: index, nextOccurrenceDate: scheduledDate }
}

export async function generateDueActivities(asOfDate = businessDate()) {
  const through = z.iso.date().parse(asOfDate)
  const ready = and(eq(recurringPlans.active, true), tenantIsCurrent(recurringPlans.tenantId), lte(sql`${recurringPlans.nextOccurrenceDate} - ${recurringPlans.leadDays}`, through))
  const due = await getDb().select({ id: recurringPlans.id }).from(recurringPlans).where(ready).orderBy(asc(recurringPlans.id))
  const recipientId = due.length ? await notificationOwnerId() : null
  let generated = 0
  for (const candidate of due) {
    generated += await getDb().transaction(async (tx) => {
      const row = (await tx.select().from(recurringPlans).where(and(eq(recurringPlans.id, candidate.id), ready)).for('update', { skipLocked: true }))[0]
      if (!row) return 0
      const { count, ...cursor } = await generatePlanOccurrences(tx, recurringPlanSelectSchema.parse(row), through, recipientId)
      await tx.update(recurringPlans).set({ ...cursor, updatedAt: new Date().toISOString() }).where(eq(recurringPlans.id, row.id))
      return count
    })
  }
  return { generated }
}
