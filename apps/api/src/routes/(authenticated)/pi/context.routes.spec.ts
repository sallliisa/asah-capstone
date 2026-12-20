import { afterAll, expect, it, vi } from 'vitest'
import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod/v4'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { app } from '../../../app'
import { closeDb, getDb } from '../../../db'
import { createSystemSession } from '../../../testing/session'
import { invalidateIdentityCache } from '../../../authorization/identity-cache'
import { modelRequest } from '../../../model-service'
import { activities } from '../activities/activities.table'
import { activityCategories } from '../activity-categories/activity-categories.table'
import { businessDate } from '../activities/dates'
import { rooms } from '../rooms/rooms.table'
import { users } from '../users/users.table'
import { tenantDetectorPredictions, tenantDetectorState } from '../tenant-detector/tenant-detector.table'
import { knowledgeChunks, knowledgeDocuments, knowledgeIndexVersions } from '../knowledge/knowledge.table'
import { queryVectors } from '../../../knowledge/cloudflare'
import { rerankerModel, retrievalPolicy } from '../../../knowledge/rank'
import { piRoutingEvents } from './pi.table'
import { permissions } from '../permissions/permissions.table'
import { roleAssignments, rolePermissions, roles } from '../roles/roles.table'

vi.mock('../../../model-service', () => ({ modelRequest: vi.fn().mockResolvedValue({ status: 'routed', intent: 'finances', confidence: 0.9, margin: 0.8, modelVersion: 'external-intent-test' }) }))
vi.mock('../../../knowledge/cloudflare', () => ({ embeddingModel: '@cf/baai/bge-m3', embeddingDimensions: 1024, embedTexts: vi.fn().mockResolvedValue([Array(1024).fill(0)]), queryVectors: vi.fn(), cloudflareRequest: vi.fn().mockResolvedValue({ response: [{ id: 0, score: 0.9 }] }) }))
const versionIds: string[] = []
const documentIds: string[] = []
const activityIds: string[] = []
const roomIds: string[] = []
const ownerIds: string[] = []
const tenantIds: string[] = []
const createdRoleIds: string[] = []

async function grantOwnerRole(userId: string) {
  const db = getDb()
  let role = (await db.select({ id: roles.id }).from(roles).where(eq(roles.roleCode, 'owner')).limit(1))[0]
  if (!role) {
    const id = `test-role-owner-${crypto.randomUUID()}`
    await db.insert(roles).values({ id, roleCode: 'owner', name: 'Owner', active: true })
    createdRoleIds.push(id)
    role = { id }
  }
  await db.insert(roleAssignments).values({ userId, roleId: role.id, active: true })
  invalidateIdentityCache()
}

afterAll(async () => {
  if (versionIds.length) await getDb().delete(knowledgeChunks).where(inArray(knowledgeChunks.versionId, versionIds))
  if (versionIds.length) await getDb().delete(knowledgeIndexVersions).where(inArray(knowledgeIndexVersions.id, versionIds))
  if (documentIds.length) await getDb().delete(knowledgeDocuments).where(inArray(knowledgeDocuments.id, documentIds))
  if (ownerIds.length) await getDb().delete(piRoutingEvents).where(inArray(piRoutingEvents.ownerId, ownerIds))
  if (ownerIds.length) await getDb().delete(roleAssignments).where(inArray(roleAssignments.userId, ownerIds))
  if (createdRoleIds.length) await getDb().delete(roles).where(inArray(roles.id, createdRoleIds))
  if (activityIds.length) await getDb().delete(activities).where(inArray(activities.id, activityIds))
  if (tenantIds.length) await getDb().delete(tenantDetectorState).where(inArray(tenantDetectorState.tenantId, tenantIds))
  if (tenantIds.length) await getDb().delete(tenantDetectorPredictions).where(inArray(tenantDetectorPredictions.tenantId, tenantIds))
  if (roomIds.length) await getDb().delete(rooms).where(inArray(rooms.id, roomIds))
  if (tenantIds.length) await getDb().delete(users).where(inArray(users.id, tenantIds))
  await closeDb()
})

const textResult = z.object({ content: z.array(z.object({ type: z.literal('text'), text: z.string() })), isError: z.boolean().optional() })

it('routes through a model-selected private context and applies the configured owner read permissions through the public test MCP', async () => {
  const owner = await createSystemSession(['view-activities', 'create-activities'], 'pi-tools-owner')
  ownerIds.push(owner.userId)
  const other = await createSystemSession(['view-activities'], 'pi-tools-other')
  await grantOwnerRole(owner.userId)
  const room = (
    await getDb()
      .insert(rooms)
      .values({ roomCode: crypto.randomUUID().slice(0, 20), name: 'Pi cash room' })
      .returning()
  )[0]
  roomIds.push(room.id)
  const created = await app.request('/activities/create', {
    method: 'POST',
    headers: { cookie: owner.cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Pi recorded income', roomId: room.id, financialKind: 'income', amount: 1234 }),
  })
  expect(created.status).toBe(201)
  const record = z.object({ data: z.object({ id: z.string(), paymentDate: z.string() }) }).parse(await created.json()).data
  activityIds.push(record.id)
  const tasks = await getDb().insert(activities).values([
    { name: 'Pi today task', roomId: room.id, dueDate: record.paymentDate, taskTarget: 'work' },
    { name: 'Pi overdue task', roomId: room.id, dueDate: '2020-01-01', taskTarget: 'work' },
    { name: 'Pi cancelled task', roomId: room.id, dueDate: record.paymentDate, taskTarget: 'work', workStatus: 'cancelled' },
  ]).returning()
  activityIds.push(...tasks.map(({ id }) => id))
  expect(
    (await app.request('/pi/context', { method: 'POST', headers: { cookie: other.cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ question: 'Berapa biaya perbaikan?' }) })).status
  ).toBe(403)
  const client = new Client({ name: 'kos-business-proof', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(new URL('http://localhost/pi-tools'), {
    fetch: async (input, init) => app.fetch(new Request(input, init)),
  })
  try {
    await client.connect(transport)
    const forbiddenDocument = textResult.parse(await client.callTool({ name: 'getQuestionContext', arguments: { question: 'Berapa biaya perbaikan?', document: 'rooms' } }))
    expect(forbiddenDocument.isError).toBe(true)
    const routed = textResult.parse(await client.callTool({ name: 'getQuestionContext', arguments: { question: 'Berapa biaya perbaikan?' } }))
    const context = z
      .object({ status: z.literal('routed'), prediction: z.object({ intent: z.literal('finances') }), document: z.object({ id: z.literal('finances'), content: z.string().min(100) }) })
      .parse(JSON.parse(routed.content[0].text))
    expect(context.document.id).toBe('finances')
    expect(await getDb().select().from(piRoutingEvents).where(eq(piRoutingEvents.ownerId, owner.userId))).toHaveLength(1)
    const result = textResult.parse(
      await client.callTool({ name: 'readAppData', arguments: { request: { operation: 'finances', period: 'custom', from: record.paymentDate, to: record.paymentDate, roomId: room.id } } })
    )
    expect(JSON.parse(result.content[0].text)).toMatchObject({ income: 1234, expenses: 0, net: 1234 })
    const write = textResult.parse(await client.callTool({ name: 'readAppData', arguments: { request: { operation: 'update-activity', id: record.id, amount: 999 } } }))
    expect(write.isError).toBe(true)
    expect((await getDb().select().from(activities).where(eq(activities.id, record.id)))[0].amount).toBe(1234)
    vi.mocked(modelRequest).mockResolvedValueOnce({ status: 'uncertain', intent: null, confidence: 0.3, margin: 0.01, modelVersion: 'external-intent-test' })
    const uncertain = textResult.parse(await client.callTool({ name: 'getQuestionContext', arguments: { question: 'Hari ini apa yang harus beres?' } }))
    const unclear = JSON.parse(uncertain.content[0].text)
    expect(unclear.status).toBe('uncertain')
    expect(unclear.document).toBeUndefined()
    const agenda = async (due: 'today' | 'overdue') => {
      const read = textResult.parse(await client.callTool({ name: 'readAppData', arguments: { request: { operation: 'agenda', roomId: room.id, due } } }))
      expect(read.isError).not.toBe(true)
      return JSON.parse(read.content[0].text)
    }
    expect(await agenda('today')).toMatchObject({ date: record.paymentDate, total: 1, data: [{ id: tasks[0].id }] })
    expect(await agenda('overdue')).toMatchObject({ total: 1, data: [{ id: tasks[1].id }] })
    const [permission] = await getDb().select({ id: permissions.id }).from(permissions).where(eq(permissions.permissionCode, 'view-activities'))
    const assignedRoles = await getDb().select({ id: roleAssignments.roleId }).from(roleAssignments).where(and(eq(roleAssignments.userId, owner.userId), eq(roleAssignments.active, true)))
    const revoked = await getDb().update(rolePermissions).set({ active: false }).where(and(
      inArray(rolePermissions.roleId, assignedRoles.map(({ id }) => id)),
      eq(rolePermissions.permissionId, permission.id),
      eq(rolePermissions.active, true),
    )).returning({ roleId: rolePermissions.roleId })
    try {
      const denied = textResult.parse(await client.callTool({ name: 'readAppData', arguments: { request: { operation: 'agenda' } } }))
      expect(denied.isError).toBe(true)
    } finally {
      await getDb().update(rolePermissions).set({ active: true }).where(and(
        inArray(rolePermissions.roleId, revoked.map(({ roleId }) => roleId)),
        eq(rolePermissions.permissionId, permission.id),
      ))
    }
  } finally {
    await getDb().delete(roleAssignments).where(eq(roleAssignments.userId, owner.userId))
    invalidateIdentityCache()
    await client.close()
  }
})

it('returns passages only from the active corpus and permitted area even when the vector provider returns other matches', async () => {
  const owner = await createSystemSession([], 'pi-rag-owner')
  ownerIds.push(owner.userId)
  await grantOwnerRole(owner.userId)
  const activeId = crypto.randomUUID()
  const candidateId = crypto.randomUUID()
  versionIds.push(activeId, candidateId)
  const documentId = crypto.randomUUID()
  documentIds.push(documentId)
  await getDb().insert(knowledgeDocuments).values({ id: documentId, title: 'Published guide', area: 'guidance', path: 'fixture-guide.md', contentHash: 'fixture-hash' })
  await getDb()
    .insert(knowledgeIndexVersions)
    .values([
      { id: activeId, embeddingModel: '@cf/baai/bge-m3', rerankerModel, retrievalPolicy, dimensions: 1024, indexName: 'fixture-index', state: 'active', minimumScore: 0.75, minimumRetrievalScore: 0.25 },
      { id: candidateId, embeddingModel: '@cf/baai/bge-m3', rerankerModel, retrievalPolicy, dimensions: 1024, indexName: 'fixture-index', state: 'indexed', minimumScore: 0.75, minimumRetrievalScore: 0.25 },
    ])
  const published = crypto.randomUUID()
  const candidate = crypto.randomUUID()
  const wrongArea = crypto.randomUUID()
  await getDb()
    .insert(knowledgeChunks)
    .values([
      {
        id: published,
        vectorId: published,
        versionId: activeId,
        documentId,
        title: 'Published guide',
        area: 'guidance',
        section: 'Payment entry',
        ordinal: 0,
        text: 'Current published guidance',
        contentHash: 'current-hash',
      },
      {
        id: candidate,
        vectorId: candidate,
        versionId: candidateId,
        documentId,
        title: 'Candidate guide',
        area: 'guidance',
        section: 'Payment entry',
        ordinal: 0,
        text: 'Unpublished candidate',
        contentHash: 'candidate-hash',
      },
      {
        id: wrongArea,
        vectorId: wrongArea,
        versionId: activeId,
        documentId,
        title: 'Other area',
        area: 'other-area',
        section: 'Other section',
        ordinal: 1,
        text: 'Outside the permitted area',
        contentHash: 'other-hash',
      },
    ])
  vi.mocked(modelRequest).mockResolvedValueOnce({ status: 'routed', intent: 'guidance', confidence: 0.9, margin: 0.8, modelVersion: 'external-intent-test' })
  vi.mocked(queryVectors).mockResolvedValueOnce([
    { id: candidate, score: 0.99 },
    { id: wrongArea, score: 0.98 },
    { id: published, score: 0.9 },
  ])
  const response = await app.request('/pi/context', {
    method: 'POST',
    headers: { cookie: owner.cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'Bagaimana mencatat pembayaran?' }),
  })
  expect(response.status).toBe(200)
  const result = z
    .object({ data: z.object({ retrieval: z.object({ status: z.literal('ok'), passages: z.array(z.object({ passageId: z.string(), text: z.string() })) }) }) })
    .parse(await response.json())
  expect(result.data.retrieval.passages.map((passage) => passage.passageId)).toEqual([published])
  expect(result.data.retrieval.passages[0].text).toBe('Current published guidance')
  await getDb().delete(roleAssignments).where(eq(roleAssignments.userId, owner.userId))
  invalidateIdentityCache()
})

it('summarizes rent arrears separately from unrecorded current-month drafts, returns room grades, and filters drafts by dueFrom/dueTo', async () => {
  const owner = await createSystemSession(['view-activities', 'view-rooms', 'view-users'], 'pi-rent-owner')
  ownerIds.push(owner.userId)
  await grantOwnerRole(owner.userId)
  const db = getDb()
  await db.insert(activityCategories).values({ id: 'activity-category-room-rent', name: 'Room Rent' }).onConflictDoNothing()
  const tenant = (
    await db
      .insert(users)
      .values({ name: 'Rent Summary Tenant', email: `rent-tenant-${crypto.randomUUID()}@example.invalid`, statusCode: 'active' })
      .returning()
  )[0]
  tenantIds.push(tenant.id)
  const room = (
    await db
      .insert(rooms)
      .values({ roomCode: `R-${crypto.randomUUID().slice(0, 8)}`, name: 'Rent Room', occupantId: tenant.id })
      .returning()
  )[0]
  roomIds.push(room.id)
  const today = businessDate()
  const currentMonth = today.slice(0, 7)
  const priorAnchor = new Date(`${currentMonth}-01T00:00:00.000Z`)
  priorAnchor.setUTCMonth(priorAnchor.getUTCMonth() - 1)
  const priorMonth = priorAnchor.toISOString().slice(0, 7)
  const prediction = (
    await db
      .insert(tenantDetectorPredictions)
      .values({
        tenantId: tenant.id,
        asOfDate: today,
        sourceRevision: 1,
        inputHash: crypto.randomUUID(),
        modelVersion: 'test-model',
        featureVersion: 'test-features',
        input: {},
        result: { status: 'eligible', grade: 'C', score: 0.8 },
        grade: 'C',
        score: 0.8,
      })
      .returning()
  )[0]
  await db
    .insert(tenantDetectorState)
    .values({
      tenantId: tenant.id,
      sourceRevision: 2,
      pending: false,
      latestPredictionId: prediction.id,
    })
    .onConflictDoUpdate({
      target: tenantDetectorState.tenantId,
      set: { sourceRevision: 2, pending: false, latestPredictionId: prediction.id },
    })
  const inserted = await db
    .insert(activities)
    .values([
      {
        name: 'Prior Unpaid Rent',
        roomId: room.id,
        tenantId: tenant.id,
        categoryId: 'activity-category-room-rent',
        financialKind: 'income',
        amount: 1500000,
        paymentStatus: 'draft',
        dueDate: `${priorMonth}-08`,
        taskTarget: 'payment',
      },
      {
        name: 'Prior Cancelled Rent',
        roomId: room.id,
        tenantId: tenant.id,
        categoryId: 'activity-category-room-rent',
        financialKind: 'income',
        amount: 1500000,
        workStatus: 'cancelled',
        paymentStatus: 'draft',
        dueDate: `${priorMonth}-05`,
        taskTarget: 'payment',
      },
      {
        name: 'Current Month Draft Rent',
        roomId: room.id,
        tenantId: tenant.id,
        categoryId: 'activity-category-room-rent',
        financialKind: 'income',
        amount: 1500000,
        paymentStatus: 'draft',
        dueDate: `${currentMonth}-10`,
        taskTarget: 'payment',
      },
    ])
    .returning()
  activityIds.push(...inserted.map(({ id }) => id))
  const client = new Client({ name: 'kos-rent-proof', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(new URL('http://localhost/pi-tools'), {
    fetch: async (input, init) => app.fetch(new Request(input, init)),
  })
  try {
    await client.connect(transport)
    const summaryRaw = textResult.parse(await client.callTool({ name: 'readAppData', arguments: { request: { operation: 'rent-summary', roomId: room.id, months: 2 } } }))
    expect(summaryRaw.isError).not.toBe(true)
    const summary = JSON.parse(summaryRaw.content[0].text)
    expect(summary.currentMonthState).toBe('unrecorded')
    expect(summary.priorMonthsUnpaid).toMatchObject({
      totalBills: 1,
      roomCount: 1,
      totalAmount: 1500000,
      items: [{ id: inserted[0].id, roomCode: room.roomCode, tenantName: tenant.name, attentionGrade: 'C', month: priorMonth, amount: 1500000 }],
    })
    expect(summary.currentMonthSummary).toMatchObject({
      month: currentMonth,
      totalBills: 1,
      settledCount: 0,
      draftCount: 1,
      draftAmount: 1500000,
    })
    expect(summary.monthlyTrend).toEqual([
      { month: currentMonth, totalBills: 1, settledCount: 0, draftCount: 1, settledAmount: 0, draftAmount: 1500000 },
      { month: priorMonth, totalBills: 1, settledCount: 0, draftCount: 1, settledAmount: 0, draftAmount: 1500000 },
    ])
    const roomsRaw = textResult.parse(await client.callTool({ name: 'readAppData', arguments: { request: { operation: 'rooms', roomId: room.id } } }))
    expect(JSON.parse(roomsRaw.content[0].text).data).toMatchObject([
      { id: room.id, occupantId: tenant.id, attentionGrade: 'C', assessmentAsOfDate: today, assessmentStale: true },
    ])
    const draftsRaw = textResult.parse(
      await client.callTool({
        name: 'readAppData',
        arguments: {
          request: {
            operation: 'activities',
            roomId: room.id,
            categoryId: 'activity-category-room-rent',
            paymentStatus: 'draft',
            dueFrom: `${priorMonth}-01`,
            dueTo: `${priorMonth}-28`,
            openTasks: true,
          },
        },
      })
    )
    expect(JSON.parse(draftsRaw.content[0].text)).toMatchObject({
      total: 1,
      data: [{ id: inserted[0].id, categoryName: 'Room Rent' }],
    })
    const invalidRange = textResult.parse(
      await client.callTool({
        name: 'readAppData',
        arguments: { request: { operation: 'activities', dueFrom: `${currentMonth}-15`, dueTo: `${currentMonth}-01` } },
      })
    )
    expect(invalidRange.isError).toBe(true)
  } finally {
    await getDb().delete(roleAssignments).where(eq(roleAssignments.userId, owner.userId))
    invalidateIdentityCache()
    await client.close()
  }
})
