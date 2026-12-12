import { completeCollection } from '../../../../schema'
import { z } from 'zod/v4'
import { listMetaSchema, defineRoute } from '@southneuhof/sprindle'
import { and, asc, eq, isNotNull, ne, sql } from 'drizzle-orm'
import { getDb } from '../../../../db'
import { requirePermission } from '../../../../identity'
import { rooms } from '../../rooms/rooms.table'
import { users } from '../../users/users.table'
import { detectorResultSchema } from '../schema'
import { tenantDetectorPredictions, tenantDetectorState } from '../tenant-detector.table'

export const GET = defineRoute({
  ...requirePermission('view-rooms'),
  response: z.object({
    data: z.array(
      z.object({
        tenantId: z.string(),
        tenantName: z.string(),
        pending: z.boolean(),
        stale: z.boolean(),
        error: z.string().nullable(),
        rooms: z.array(z.object({ id: z.string(), name: z.string(), tenantId: z.string().nullable() })),
        prediction: detectorResultSchema.extend({ generatedAt: z.string() }).nullable(),
      })
    ),
    meta: listMetaSchema,
  }),
  action: async () => {
    const rows = await getDb()
      .select({ tenantId: users.id, tenantName: users.name, state: tenantDetectorState, prediction: tenantDetectorPredictions })
      .from(tenantDetectorState)
      .innerJoin(users, eq(users.id, tenantDetectorState.tenantId))
      .leftJoin(tenantDetectorPredictions, eq(tenantDetectorPredictions.id, tenantDetectorState.latestPredictionId))
      .where(and(ne(users.statusCode, 'non_active'), sql`exists (select 1 from ${rooms} where ${rooms.occupantId} = ${users.id})`))
      .orderBy(
        sql`case ${tenantDetectorPredictions.grade} when 'C' then 0 when 'B' then 1 when 'A' then 2 else 3 end`,
        sql`max(${tenantDetectorPredictions.generatedAt}) over (partition by ${tenantDetectorPredictions.modelVersion}) desc nulls last`,
        asc(tenantDetectorPredictions.modelVersion),
        sql`${tenantDetectorPredictions.score} desc nulls last`,
        asc(users.name)
      )
    const roomRows = await getDb().select({ id: rooms.id, name: rooms.roomCode, tenantId: rooms.occupantId }).from(rooms).where(isNotNull(rooms.occupantId))
    const data = rows.map((row) => ({
      tenantId: row.tenantId,
      tenantName: row.tenantName,
      rooms: roomRows.filter((room) => room.tenantId === row.tenantId),
      pending: row.state.pending,
      error: row.state.error,
      stale: Boolean(row.prediction && row.state.sourceRevision !== row.prediction.sourceRevision),
      prediction: row.prediction ? { generatedAt: row.prediction.generatedAt, ...detectorResultSchema.parse(row.prediction.result) } : null,
    }))
    return completeCollection(data)
  },
})
