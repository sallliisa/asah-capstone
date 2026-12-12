import { afterAll, expect, it, vi } from 'vitest'
import { eq, inArray } from 'drizzle-orm'
import { z } from 'zod/v4'
import { app } from '../../../app'
import { closeDb, getDb } from '../../../db'
import { createSystemSession } from '../../../testing/session'
import { recurringPlans } from '../recurring-plans/recurring-plans.table'
import { upcomingPlanSchema } from '../recurring-plans/schema'
import { activities } from './activities.table'
import { rooms } from '../rooms/rooms.table'
import { activityCategories } from '../activity-categories/activity-categories.table'
import { tenantDetectorState } from '../tenant-detector/tenant-detector.table'
import { users } from '../users/users.table'
import { activityDashboardSchema, activityPublicSchema } from './schema'

const activityIds: string[] = []
const planIds: string[] = []
const roomIds: string[] = []
const prefix = `dashboard-${crypto.randomUUID()}`
function request(path: string, cookie?: string, body?: object, method = body ? 'POST' : 'GET') {
  return app.request(path, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) })
}
async function create(cookie: string, body: object) {
  const response = await request('/activities/create', cookie, { name: prefix, ...body })
  expect(response.status).toBe(201)
  const row = z.object({ data: activityPublicSchema }).parse(await response.json()).data
  activityIds.push(row.id)
  return row
}
afterAll(async () => {
  if (activityIds.length) await getDb().delete(activities).where(inArray(activities.id, activityIds))
  if (planIds.length) await getDb().delete(recurringPlans).where(inArray(recurringPlans.id, planIds))
  if (roomIds.length) await getDb().delete(rooms).where(inArray(rooms.id, roomIds))
  await closeDb()
})

it('archives a departing tenant across dashboard reads and keeps their unpaid rent findable', async () => {
  const manager = await createSystemSession(['list-users', 'update-users', 'view-activities', 'view-recurring-plans', 'view-rooms'], 'dashboard-move-out')
  const tenantName = `${prefix} departing`
  const currentName = `${prefix} current`
  const db = getDb()
  const tenants = await db.insert(users).values([tenantName, currentName, `${prefix} staff`].map((name) => ({ id: crypto.randomUUID(), name, email: `${crypto.randomUUID()}@example.invalid` }))).returning()
  const [departing, current, staff] = tenants
  const ids = tenants.map(({ id }) => id)
  const rentCategory = 'activity-category-room-rent'
  await db.insert(activityCategories).values({ id: rentCategory, name: 'Room Rent' }).onConflictDoNothing()
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    vi.setSystemTime(new Date('2025-02-10T00:00:00.000Z'))
    const [room] = await db.insert(rooms).values({ roomCode: `M-${crypto.randomUUID().slice(0, 8)}`, name: tenantName, occupantId: departing.id }).returning()
    const plans = await db.insert(recurringPlans).values([departing, current].map(({ id, name }) => ({
      tenantId: id, roomId: room.id, name, intervalUnit: 'month', startDate: '2025-02-12', nextOccurrenceDate: '2025-02-12',
    }))).returning()
    const [unpaid, control] = await db.insert(activities).values([
      { tenantId: departing.id, roomId: room.id, name: tenantName, categoryId: rentCategory, dueDate: '2025-02-12', taskTarget: 'payment', financialKind: 'income', amount: 400, paymentStatus: 'draft' },
      { tenantId: current.id, roomId: room.id, name: currentName, categoryId: rentCategory, dueDate: '2025-02-10', taskTarget: 'payment', financialKind: 'income', amount: 600, paymentStatus: 'draft' },
      { tenantId: departing.id, roomId: room.id, name: tenantName, categoryId: rentCategory, workStatus: 'completed', completedDate: '2025-02-01', financialKind: 'income', amount: 1500, paymentStatus: 'settled', paymentDate: '2025-02-01' },
    ]).returning()
    const read = async (path: string) => {
      const response = await request(path, manager.cookie)
      expect(response.status).toBe(200)
      return response.json()
    }
    const snapshot = async () => activityDashboardSchema.parse((await read('/activities/dashboard')).data[0])
    const before = await snapshot()
    expect(before.upcoming).toEqual(expect.arrayContaining([expect.objectContaining({ id: unpaid.id, roomName: room.roomCode, tenantName })]))
    expect((await read('/recurring-plans/upcoming')).data).toEqual(expect.arrayContaining([expect.objectContaining({ planId: plans[0].id, tenantName })]))

    for (const { id } of [departing, staff]) {
      expect((await request(`/users/update/${id}`, manager.cookie, { statusCode: 'non_active' }, 'PATCH')).status).toBe(200)
    }
    const after = await snapshot()
    expect(after.income).toBe(before.income - 1500)
    expect(after.attention.total).toBe(before.attention.total - 1)
    expect(after.attention.items.map(({ id }) => id)).toContain(control.id)
    expect(after.upcoming.map(({ id }) => id)).not.toContain(unpaid.id)
    const upcomingPlans = (await read('/recurring-plans/upcoming')).data
    expect(upcomingPlans).not.toEqual(expect.arrayContaining([expect.objectContaining({ planId: plans[0].id })]))
    expect(upcomingPlans).toEqual(expect.arrayContaining([expect.objectContaining({ planId: plans[1].id, tenantName: currentName })]))
    expect((await db.select().from(rooms).where(eq(rooms.id, room.id)))[0].occupantId).toBeNull()
    expect((await db.select().from(recurringPlans).where(eq(recurringPlans.id, plans[0].id)))[0].active).toBe(false)
    expect((await read(`/activities/list?tenantId=${departing.id}`)).meta.total).toBe(2)
    const archived = await read(`/users/list?search=${prefix}&accountType=tenant&statusCode=non_active&rent=unpaid`)
    expect(archived.meta.total).toBe(1)
    expect(archived.data[0].id).toBe(departing.id)
    expect((await read(`/users/list?search=${prefix}&accountType=tenant&statusCode=non_active`)).meta.total).toBe(1)
  } finally {
    vi.useRealTimers()
    await db.delete(activities).where(inArray(activities.tenantId, ids))
    await db.delete(recurringPlans).where(inArray(recurringPlans.tenantId, ids))
    await db.delete(rooms).where(eq(rooms.name, tenantName))
    await db.delete(tenantDetectorState).where(inArray(tenantDetectorState.tenantId, ids))
    await db.delete(users).where(inArray(users.id, ids))
  }
})
it('reports actual month cash, fills days, and keeps work and payment follow-up independent', async () => {
  const manager = await createSystemSession(['view-activities', 'create-activities', 'update-activities'], 'dashboard-cash')
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    vi.setSystemTime(new Date('2026-11-09T18:00:00.000Z'))
    const read = async () => z.object({ data: z.array(activityDashboardSchema), meta: z.object({ total: z.number() }) }).parse(await (await request('/activities/dashboard?pageSize=1&page=99', manager.cookie)).json()).data[0]!
    const before = await read()
    await create(manager.cookie, { financialKind: 'income', amount: 1000, paymentDate: '2026-11-01' })
    await create(manager.cookie, { financialKind: 'expense', amount: 200, paymentDate: '2026-11-10' })
    await create(manager.cookie, { financialKind: 'expense', amount: 900, paymentDate: '2026-10-31' })
    await create(manager.cookie, { financialKind: 'expense', amount: 800, paymentDate: '2026-11-11' })
    const draft = await create(manager.cookie, { financialKind: 'expense', amount: 700 })
    expect((await request(`/activities/update/${draft.id}`, manager.cookie, { paymentStatus: 'draft', paymentDate: null, workStatus: 'cancelled' }, 'PATCH')).status).toBe(200)
    const paid = await create(manager.cookie, { financialKind: 'income', amount: 300, paymentDate: '2026-11-02' })
    expect((await request(`/activities/update/${paid.id}`, manager.cookie, { workStatus: 'in_progress' }, 'PATCH')).status).toBe(200)
    await create(manager.cookie, {})
    const plan = (await getDb().insert(recurringPlans).values({ name: prefix, startDate: '2026-11-01', nextOccurrenceDate: '2026-11-01', active: false }).returning())[0]!
    planIds.push(plan.id)
    const scheduled = await getDb().insert(activities).values([
      { name: `${prefix}-clean`, recurringPlanId: plan.id, occurrenceDate: '2026-11-01' },
      { name: `${prefix}-paid-work`, recurringPlanId: plan.id, occurrenceDate: '2026-11-02', financialKind: 'expense', amount: 50, paymentStatus: 'settled', paymentDate: '2026-10-31' },
      { name: `${prefix}-unpaid-cancelled`, recurringPlanId: plan.id, occurrenceDate: '2026-11-03', workStatus: 'cancelled', financialKind: 'expense', amount: 60, paymentStatus: 'draft' },
    ]).returning()
    activityIds.push(...scheduled.map((row) => row.id))
    const after = await read()
    expect(after).toMatchObject({ today: '2026-11-10', periodStart: '2026-11-01', periodEnd: '2026-11-10', income: before.income + 1300, expenses: before.expenses + 200, net: before.net + 1100 })
    expect(after.daily).toHaveLength(10)
    expect(after.daily[0]!.income - before.daily[0]!.income).toBe(1000)
    expect(after.daily[9]!.expenses - before.daily[9]!.expenses).toBe(200)
    expect(after.daily[9]!.cumulativeNet - before.daily[9]!.cumulativeNet).toBe(1100)
    expect(after.expensesByRoom.reduce((sum, row) => sum + row.amount, 0)).toBe(after.expenses)
    expect(after.expensesByCategory.reduce((sum, row) => sum + row.amount, 0)).toBe(after.expenses)
    expect(after.attention.total).toBe(before.attention.total + 3)
    expect(after.attention.items.find((row) => row.name === `${prefix}-clean`)).toMatchObject({ overdue: true })
    expect(after.attention.items.find((row) => row.name === `${prefix}-paid-work`)).toMatchObject({ overdue: true })
    expect(after.attention.items.some((row) => row.name === `${prefix}-unpaid-cancelled`)).toBe(false)
    expect(after.attention.items.find((row) => row.id === paid.id)).toMatchObject({ workStatus: 'in_progress', paymentStatus: 'settled', overdue: false })
    expect(after.attention.items.some((row) => row.id === draft.id)).toBe(false)
  } finally {
    vi.useRealTimers()
  }
})

it('keeps scheduled tasks open until their own completion event and uses the same record for payment', async () => {
  const manager = await createSystemSession(['view-activities', 'create-activities', 'update-activities'], 'dashboard-schedule-once')
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    vi.setSystemTime(new Date('2026-11-09T18:00:00.000Z'))
    const taskPrefix = `${prefix}-schedule`
    const rent = await create(manager.cookie, { name: `${taskPrefix}-rent`, financialKind: 'income', amount: 600, dueDate: '2026-11-12' })
    const repair = await create(manager.cookie, { name: `${taskPrefix}-repair`, financialKind: 'expense', amount: 200, dueDate: '2026-11-11', taskTarget: 'work' })
    expect(rent).toMatchObject({ workStatus: 'planned', paymentStatus: 'draft', occurrenceDate: null })
    const dashboard = async () => z.object({ data: z.array(activityDashboardSchema) }).parse(await (await request('/activities/dashboard', manager.cookie)).json()).data[0]
    const listed = async (query: string) => z.object({ data: z.array(activityPublicSchema) }).parse(await (await request(`/activities/list?${query}&search=${taskPrefix}`, manager.cookie)).json()).data
    const edit = async (id: string, data: object) => {
      expect((await request(`/activities/update/${id}`, manager.cookie, data, 'PATCH')).status).toBe(200)
    }
    expect((await dashboard()).upcoming).toEqual(expect.arrayContaining([expect.objectContaining({ id: rent.id }), expect.objectContaining({ id: repair.id })]))
    expect((await listed('openTasks=true&sort=dueDate&order=asc')).map((row) => row.id)).toEqual([repair.id, rent.id])
    await edit(repair.id, { dueDate: '2026-11-15', paymentStatus: 'settled' })
    await edit(rent.id, { paymentStatus: 'settled' })
    expect((await listed('openTasks=true')).map((row) => row.id)).toEqual([repair.id])
    expect((await listed('financialOnly=true')).find((row) => row.id === repair.id)).toMatchObject({ paymentStatus: 'settled', dueDate: '2026-11-15' })
    await edit(repair.id, { workStatus: 'completed' })
    expect(await listed('openTasks=true')).toEqual([])
  } finally {
    vi.useRealTimers()
  }
})
it('projects active future occurrences from the cursor with calendar month anchors', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    vi.setSystemTime(new Date('2026-11-27T18:00:00.000Z'))
    const manager = await createSystemSession(['view-recurring-plans'], 'dashboard-upcoming')
    for (const values of [
      { name: `${prefix}-daily`, startDate: '2000-01-01', intervalUnit: 'day', occurrenceIndex: 0, nextOccurrenceDate: '2000-01-01' },
      { name: `${prefix}-month`, startDate: '2026-08-31', intervalUnit: 'month', occurrenceIndex: 3, nextOccurrenceDate: '2026-11-30' },
      { name: `${prefix}-paused`, startDate: '2026-11-28', intervalUnit: 'day', active: false, nextOccurrenceDate: '2026-11-28' },
      { name: `${prefix}-generated`, startDate: '2026-11-28', intervalUnit: 'week', occurrenceIndex: 1, nextOccurrenceDate: '2026-12-05' },
    ]) {
      const row = (await getDb().insert(recurringPlans).values(values).returning())[0]!
      planIds.push(row.id)
    }
    const response = await request('/recurring-plans/upcoming', manager.cookie)
    expect(response.status).toBe(200)
    const result = z.object({ data: z.array(upcomingPlanSchema), meta: z.object({ total: z.number() }) }).parse(await response.json())
    expect(result.meta.total).toBeGreaterThanOrEqual(8)
    expect(result.data).toHaveLength(8)
    expect(result.data.filter((row) => row.name === `${prefix}-daily`).map((row) => row.expectedDate)).toEqual(['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'])
    expect(result.data.find((row) => row.name === `${prefix}-month`)).toMatchObject({ expectedDate: '2026-11-30' })
    expect(result.data.some((row) => row.name === `${prefix}-paused` || row.name === `${prefix}-generated`)).toBe(false)
  } finally {
    vi.useRealTimers()
  }
})
it('requires each dashboard read permission', async () => {
  const outsider = await createSystemSession([], 'dashboard-denied')
  for (const path of ['/activities/dashboard', '/recurring-plans/upcoming']) {
    expect((await request(path)).status).toBe(401)
    expect((await request(path, outsider.cookie)).status).toBe(403)
  }
})

it('filters every cash projection by actual dates and room without filtering operational attention', async () => {
  const manager = await createSystemSession(['view-activities', 'create-activities'], 'dashboard-filters')
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    vi.setSystemTime(new Date('2026-11-10T01:00:00.000Z'))
    const roomA = (await getDb().insert(rooms).values({ roomCode: crypto.randomUUID().slice(0, 20), name: 'Cash A' }).returning())[0]
    const roomB = (await getDb().insert(rooms).values({ roomCode: crypto.randomUUID().slice(0, 20), name: 'Cash B' }).returning())[0]
    roomIds.push(roomA.id, roomB.id)
    const read = async (query: string) => z.object({ data: z.array(activityDashboardSchema) }).parse(await (await request(`/activities/dashboard?${query}`, manager.cookie)).json()).data[0]
    const before = await read('period=last-month')
    await create(manager.cookie, { financialKind: 'income', amount: 40, paymentDate: '2026-10-01', roomId: roomA.id })
    await create(manager.cookie, { financialKind: 'expense', amount: 20, paymentDate: '2026-10-31', roomId: roomA.id })
    await create(manager.cookie, { financialKind: 'expense', amount: 70, paymentDate: '2026-10-15', roomId: roomB.id })
    await create(manager.cookie, { financialKind: 'expense', amount: 100, paymentDate: '2026-10-15' })
    await create(manager.cookie, { financialKind: 'expense', amount: 900, paymentDate: '2026-11-11', roomId: roomA.id })
    const all = await read('period=last-month')
    expect(all.income - before.income).toBe(40)
    expect(all.expenses - before.expenses).toBe(190)
    const filtered = await read(`period=custom&from=2026-10-01&to=2026-10-31&roomId=${roomA.id}`)
    expect(filtered).toMatchObject({ periodStart: '2026-10-01', periodEnd: '2026-10-31', income: 40, expenses: 20, net: 20 })
    expect(filtered.daily).toHaveLength(31)
    expect(filtered.daily[0].income).toBe(40)
    expect(filtered.daily[30]).toMatchObject({ expenses: 20, cumulativeNet: 20 })
    expect(filtered.expensesByCategory.map((group) => group.amount)).toEqual([20])
    expect(filtered.expensesByRoom.map((group) => ({ id: group.id, amount: group.amount }))).toEqual([{ id: roomA.id, amount: 20 }])
    const threeMonths = await read(`period=last-three-months&roomId=${roomA.id}`)
    expect(threeMonths).toMatchObject({ periodStart: '2026-09-01', periodEnd: '2026-11-10', income: 40, expenses: 20 })
    expect(threeMonths.attention).toEqual(all.attention)
    expect(filtered.attention).toEqual(all.attention)
  } finally { vi.useRealTimers() }
})
