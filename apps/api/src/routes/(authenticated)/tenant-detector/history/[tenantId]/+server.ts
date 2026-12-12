import { listMetaSchema, defineRoute } from '@southneuhof/sprindle'
import { count, desc, eq } from 'drizzle-orm'
import { z } from 'zod/v4'
import { getDb } from '../../../../../db'
import { requirePathParam } from '../../../../../identity'
import { detectorHistorySchema, detectorResultSchema } from '../../schema'
import { tenantDetectorPredictions } from '../../tenant-detector.table'

export const GET = defineRoute({
  meta: { permission: 'view-users' },
  query: z.object({ page: z.coerce.number().int().positive().default(1) }),
  response: z.object({ data: z.array(detectorHistorySchema), meta: listMetaSchema }),
  action: async (args) => {
    const tenantId = requirePathParam(args, 'tenantId')
    const { page } = args.query
    const where = eq(tenantDetectorPredictions.tenantId, tenantId)
    const rows = await getDb()
      .select()
      .from(tenantDetectorPredictions)
      .where(where)
      .orderBy(desc(tenantDetectorPredictions.generatedAt), desc(tenantDetectorPredictions.id))
      .limit(10)
      .offset((page - 1) * 10)
    const total = (await getDb().select({ value: count() }).from(tenantDetectorPredictions).where(where))[0].value
    return {
      data: rows.map((row) => ({ id: row.id, generatedAt: row.generatedAt, sourceRevision: row.sourceRevision, inputHash: row.inputHash, ...detectorResultSchema.parse(row.result) })),
      meta: { page, pageSize: 10, total },
    }
  },
})
