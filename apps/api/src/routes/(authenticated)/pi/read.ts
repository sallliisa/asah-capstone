import { forbidden, validationError } from '@southneuhof/sprindle'
import { and, asc, count, eq, gt, gte, ilike, lt, lte, ne, or } from 'drizzle-orm'
import { z } from 'zod/v4'
import type { OrgIdentity } from '../../../authorization'
import type { PermissionCode } from '../../../authorization/catalog'
import { getDb } from '../../../db'
import { activities } from '../activities/activities.table'
import { activityDueDate, activityQuerySchema, activityWhere, activityOrder } from '../activities/query'
import { readCashDashboard } from '../activities/dashboard/projection'
import { activityDashboardQuerySchema } from '../activities/schema'
import { activityCategories } from '../activity-categories/activity-categories.table'
import { rooms } from '../rooms/rooms.table'
import { users } from '../users/users.table'
import { recurringPlans } from '../recurring-plans/recurring-plans.table'
import { readTenantAssessment } from '../tenant-detector/projection'
import { tenantDetectorPredictions, tenantDetectorState } from '../tenant-detector/tenant-detector.table'
import { businessDate } from '../activities/dates'
import { tenantIsCurrent } from '../../../tenant-reference'

const ROOM_RENT_CATEGORY_ID = 'activity-category-room-rent'
const pageFields = { limit: z.number().int().min(1).max(100).default(25), page: z.number().int().positive().default(1) }
const filterFields = { tenantId: z.string().min(1).optional(), roomId: z.string().min(1).optional(), search: z.string().max(160).optional() }
const readRequestSchema = z.discriminatedUnion('operation', [
  z.object({ operation: z.literal('rooms'), ...pageFields, ...filterFields }).strict(),
  z
    .object({
      operation: z.literal('activities'),
      ...pageFields,
      ...filterFields,
      categoryId: z.string().optional(),
      financialKind: z.enum(['none', 'income', 'expense']).optional(),
      paymentStatus: z.enum(['draft', 'settled']).optional(),
      openTasks: z.boolean().optional(),
      paymentFrom: z.iso.date().optional(),
      paymentTo: z.iso.date().optional(),
      dueFrom: z.iso.date().optional(),
      dueTo: z.iso.date().optional(),
    })
    .strict(),
  z.object({ operation: z.literal('agenda'), ...pageFields, ...filterFields, due: z.enum(['today', 'overdue', 'upcoming']).default('today'), date: z.iso.date().optional() }).strict(),
  z.object({ operation: z.literal('schedules'), ...pageFields, ...filterFields }).strict(),
  activityDashboardQuerySchema.extend({ operation: z.literal('finances') }).strict(),
  z.object({ operation: z.literal('tenant-assessment'), tenantId: z.string().min(1) }).strict(),
  z.object({ operation: z.literal('rent-summary'), roomId: z.string().min(1).optional(), tenantId: z.string().min(1).optional(), months: z.number().int().min(1).max(12).default(4) }).strict(),
])
export const piReadSchema = z.object({ request: readRequestSchema }).strict()

function requireRead(owner: OrgIdentity, ...codes: PermissionCode[]) {
  for (const code of codes) if (!owner.permissions.has(code)) throw forbidden(`Missing permission "${code}".`)
}

function shiftYearMonth(yearMonth: string, offset: number): string {
  const anchor = new Date(`${yearMonth}-01T00:00:00.000Z`)
  anchor.setUTCMonth(anchor.getUTCMonth() + offset)
  return anchor.toISOString().slice(0, 7)
}

export async function readAppData(owner: OrgIdentity, input: z.output<typeof readRequestSchema>) {
  const today = businessDate()
  if (input.operation === 'finances') {
    requireRead(owner, 'view-activities')
    return readCashDashboard(activityDashboardQuerySchema.parse(input))
  }
  if (input.operation === 'tenant-assessment') {
    requireRead(owner, 'view-users', 'view-activities')
    return readTenantAssessment(input.tenantId)
  }
  if (input.operation === 'rooms') {
    requireRead(owner, 'view-rooms', 'view-users')
    const includeAssessments = owner.permissions.has('view-activities')
    const rows = await getDb()
      .select({
        id: rooms.id,
        roomCode: rooms.roomCode,
        name: rooms.name,
        occupantId: users.id,
        occupantName: users.name,
        attentionGrade: tenantDetectorPredictions.grade,
        assessmentAsOfDate: tenantDetectorPredictions.asOfDate,
        stateRevision: tenantDetectorState.sourceRevision,
        predictionRevision: tenantDetectorPredictions.sourceRevision,
      })
      .from(rooms)
      .leftJoin(users, and(eq(users.id, rooms.occupantId), ne(users.statusCode, 'non_active')))
      .leftJoin(tenantDetectorState, eq(tenantDetectorState.tenantId, users.id))
      .leftJoin(tenantDetectorPredictions, eq(tenantDetectorPredictions.id, tenantDetectorState.latestPredictionId))
      .where(
        and(
          input.roomId ? eq(rooms.id, input.roomId) : undefined,
          input.tenantId ? eq(users.id, input.tenantId) : undefined,
          input.search ? or(ilike(rooms.roomCode, `%${input.search}%`), ilike(rooms.name, `%${input.search}%`), ilike(users.name, `%${input.search}%`)) : undefined
        )
      )
      .orderBy(asc(rooms.roomCode), asc(rooms.id))
      .limit(input.limit)
      .offset((input.page - 1) * input.limit)
    const data = rows.map((row) => ({
      id: row.id,
      roomCode: row.roomCode,
      name: row.name,
      occupantId: row.occupantId,
      occupantName: row.occupantName,
      ...(includeAssessments
        ? {
            attentionGrade: row.attentionGrade ?? null,
            assessmentAsOfDate: row.assessmentAsOfDate ?? null,
            assessmentStale: row.predictionRevision !== null && row.stateRevision !== null ? row.stateRevision !== row.predictionRevision : null,
          }
        : {}),
    }))
    return { asOfDate: today, data, page: input.page, limit: input.limit }
  }
  if (input.operation === 'rent-summary') {
    requireRead(owner, 'view-activities', 'view-rooms', 'view-users')
    const currentMonth = today.slice(0, 7)
    const currentMonthStart = `${currentMonth}-01`
    const trendMonths = Array.from({ length: input.months }, (_, index) => shiftYearMonth(currentMonth, -index))
    const windowStart = `${trendMonths[trendMonths.length - 1]}-01`
    const rows = await getDb()
      .select({
        id: activities.id,
        roomId: activities.roomId,
        roomCode: rooms.roomCode,
        tenantId: activities.tenantId,
        tenantName: users.name,
        attentionGrade: tenantDetectorPredictions.grade,
        paymentStatus: activities.paymentStatus,
        paymentDate: activities.paymentDate,
        occurrenceDate: activities.occurrenceDate,
        dueDate: activityDueDate,
        amount: activities.amount,
      })
      .from(activities)
      .leftJoin(rooms, eq(activities.roomId, rooms.id))
      .leftJoin(users, eq(users.id, activities.tenantId))
      .leftJoin(tenantDetectorState, eq(tenantDetectorState.tenantId, activities.tenantId))
      .leftJoin(tenantDetectorPredictions, eq(tenantDetectorPredictions.id, tenantDetectorState.latestPredictionId))
      .where(
        and(
          eq(activities.categoryId, ROOM_RENT_CATEGORY_ID),
          eq(activities.financialKind, 'income'),
          ne(activities.workStatus, 'cancelled'),
          tenantIsCurrent(activities.tenantId),
          input.roomId ? eq(activities.roomId, input.roomId) : undefined,
          input.tenantId ? eq(activities.tenantId, input.tenantId) : undefined,
          or(eq(activities.paymentStatus, 'draft'), gte(activityDueDate, windowStart))
        )
      )
      .orderBy(asc(rooms.roomCode), asc(activityDueDate), asc(activities.id))
    const trendMap = new Map(
      trendMonths.map((month) => [month, { month, totalBills: 0, settledCount: 0, draftCount: 0, settledAmount: 0, draftAmount: 0 }])
    )
    const priorItems: {
      id: string
      roomId: string | null
      roomCode: string | null
      tenantId: string | null
      tenantName: string | null
      attentionGrade: 'A' | 'B' | 'C' | null
      dueDate: string
      occurrenceDate: string | null
      month: string
      amount: number | null
    }[] = []
    const currentDraftItems: typeof priorItems = []
    let currentTotalBills = 0
    let currentSettledCount = 0
    let currentSettledAmount = 0
    let currentDraftCount = 0
    let currentDraftAmount = 0
    let pastDueDateCount = 0
    let dueTodayCount = 0
    let upcomingCount = 0
    for (const row of rows) {
      if (!row.dueDate) continue
      const month = row.dueDate.slice(0, 7)
      const amount = row.amount ?? 0
      const bucket = trendMap.get(month)
      if (bucket) {
        bucket.totalBills += 1
        if (row.paymentStatus === 'settled') {
          bucket.settledCount += 1
          bucket.settledAmount += amount
        } else if (row.paymentStatus === 'draft') {
          bucket.draftCount += 1
          bucket.draftAmount += amount
        }
      }
      if (month === currentMonth) {
        currentTotalBills += 1
        if (row.paymentStatus === 'settled') {
          currentSettledCount += 1
          currentSettledAmount += amount
        } else if (row.paymentStatus === 'draft') {
          currentDraftCount += 1
          currentDraftAmount += amount
          if (row.dueDate < today) pastDueDateCount += 1
          else if (row.dueDate === today) dueTodayCount += 1
          else upcomingCount += 1
          currentDraftItems.push({
            id: row.id,
            roomId: row.roomId,
            roomCode: row.roomCode,
            tenantId: row.tenantId,
            tenantName: row.tenantName,
            attentionGrade: row.attentionGrade ?? null,
            dueDate: row.dueDate,
            occurrenceDate: row.occurrenceDate,
            month,
            amount: row.amount,
          })
        }
      } else if (row.paymentStatus === 'draft' && row.dueDate < currentMonthStart) {
        priorItems.push({
          id: row.id,
          roomId: row.roomId,
          roomCode: row.roomCode,
          tenantId: row.tenantId,
          tenantName: row.tenantName,
          attentionGrade: row.attentionGrade ?? null,
          dueDate: row.dueDate,
          occurrenceDate: row.occurrenceDate,
          month,
          amount: row.amount,
        })
      }
    }
    const priorRoomIds = new Set(priorItems.map((item) => item.roomId ?? item.tenantId ?? item.id))
    const currentMonthState =
      currentTotalBills === 0
        ? 'none'
        : currentSettledCount === 0
          ? 'unrecorded'
          : currentDraftCount === 0
            ? 'settled'
            : 'partial'
    const includeCurrentDraftItems = Boolean(input.roomId || input.tenantId || (currentSettledCount > 0 && currentDraftCount <= 15))
    return {
      asOfDate: today,
      currentMonth,
      currentMonthState,
      priorMonthsUnpaid: {
        totalBills: priorItems.length,
        roomCount: priorRoomIds.size,
        totalAmount: priorItems.reduce((sum, item) => sum + (item.amount ?? 0), 0),
        items: priorItems,
      },
      currentMonthSummary: {
        month: currentMonth,
        totalBills: currentTotalBills,
        settledCount: currentSettledCount,
        settledAmount: currentSettledAmount,
        draftCount: currentDraftCount,
        draftAmount: currentDraftAmount,
        pastDueDateCount,
        dueTodayCount,
        upcomingCount,
        ...(includeCurrentDraftItems ? { unpaidItems: currentDraftItems } : {}),
      },
      monthlyTrend: trendMonths.map((month) => trendMap.get(month)!),
    }
  }
  if (input.operation === 'schedules') {
    requireRead(owner, 'view-recurring-plans')
    if (input.tenantId) requireRead(owner, 'view-users')
    const data = await getDb()
      .select({
        id: recurringPlans.id,
        name: recurringPlans.name,
        roomId: recurringPlans.roomId,
        tenantId: recurringPlans.tenantId,
        categoryId: recurringPlans.categoryId,
        startDate: recurringPlans.startDate,
        nextOccurrenceDate: recurringPlans.nextOccurrenceDate,
        intervalCount: recurringPlans.intervalCount,
        intervalUnit: recurringPlans.intervalUnit,
        active: recurringPlans.active,
      })
      .from(recurringPlans)
      .where(
        and(
          eq(recurringPlans.active, true),
          tenantIsCurrent(recurringPlans.tenantId),
          input.roomId ? eq(recurringPlans.roomId, input.roomId) : undefined,
          input.tenantId ? eq(recurringPlans.tenantId, input.tenantId) : undefined,
          input.search ? ilike(recurringPlans.name, `%${input.search}%`) : undefined
        )
      )
      .orderBy(asc(recurringPlans.nextOccurrenceDate), asc(recurringPlans.id))
      .limit(input.limit)
      .offset((input.page - 1) * input.limit)
    return { asOfDate: today, data: data.map((plan) => ({ ...plan, generationPending: plan.nextOccurrenceDate <= today })), page: input.page, limit: input.limit }
  }
  requireRead(owner, 'view-activities')
  if (input.tenantId) requireRead(owner, 'view-users')
  if (input.operation === 'activities' && input.dueFrom && input.dueTo && input.dueFrom > input.dueTo) {
    throw validationError('The end date must not precede the start date.')
  }
  const agenda = input.operation === 'agenda' ? input : undefined
  const anchor = agenda?.date ?? today
  const due = agenda?.due === 'overdue' ? lt(activityDueDate, anchor) : agenda?.due === 'upcoming' ? gt(activityDueDate, anchor) : eq(activityDueDate, anchor)
  const scope =
    input.operation === 'activities'
      ? and(
          input.dueFrom ? gte(activityDueDate, input.dueFrom) : undefined,
          input.dueTo ? lte(activityDueDate, input.dueTo) : undefined
        )
      : due
  const query = activityQuerySchema.parse({
    page: input.page,
    pageSize: input.limit,
    search: input.search,
    roomId: input.roomId,
    tenantId: input.tenantId,
    ...(input.operation === 'activities' ? {
      categoryId: input.categoryId,
      financialKind: input.financialKind,
      paymentStatus: input.paymentStatus,
      openTasks: input.openTasks,
      paymentFrom: input.paymentFrom,
      paymentTo: input.paymentTo,
    } : { openTasks: true, sort: 'dueDate', order: 'asc' }),
    currentTenancies: agenda !== undefined,
  })
  const where = activityWhere(query, scope)
  const db = getDb()
  const [data, totals] = await Promise.all([db
    .select({
      id: activities.id,
      name: activities.name,
      roomId: activities.roomId,
      roomCode: rooms.roomCode,
      tenantId: activities.tenantId,
      tenantName: users.name,
      categoryId: activities.categoryId,
      categoryName: activityCategories.name,
      workStatus: activities.workStatus,
      completedDate: activities.completedDate,
      financialKind: activities.financialKind,
      amount: activities.amount,
      paymentStatus: activities.paymentStatus,
      paymentDate: activities.paymentDate,
      occurrenceDate: activities.occurrenceDate,
      dueDate: activityDueDate,
    })
    .from(activities)
    .leftJoin(rooms, eq(activities.roomId, rooms.id))
    .leftJoin(users, eq(users.id, activities.tenantId))
    .leftJoin(activityCategories, eq(activities.categoryId, activityCategories.id))
    .where(where)
    .orderBy(...activityOrder(query))
    .limit(input.limit)
    .offset((input.page - 1) * input.limit),
    db.select({ total: count() }).from(activities).where(where),
  ])
  return { asOfDate: today, ...(agenda ? { date: anchor, due: agenda.due } : {}), data, total: totals[0]?.total ?? 0, page: input.page, limit: input.limit }
}
