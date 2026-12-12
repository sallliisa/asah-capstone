import { list } from '@southneuhof/sprindle'
import { and, count, type SQL } from 'drizzle-orm'
import { getDb } from '../../../../db'
import { requirePermission } from '../../../../identity'
import { activities } from '../activities.table'
import { activityOrder, activityQuerySchema, activityWhere } from '../query'
import { activitySelectSchema } from '../schema'

export const GET = list({
  ...requirePermission('view-activities'),
  query: activityQuerySchema,
  run: async ({ state }) => {
    const { query } = state
    const where = activityWhere(query, and(...state.where as SQL[]))
    const [rows, totals] = await Promise.all([
      getDb().select().from(activities).where(where).orderBy(...activityOrder(query)).limit(query.pageSize).offset((query.page - 1) * query.pageSize),
      getDb().select({ total: count() }).from(activities).where(where),
    ])
    return { data: rows.map((row) => activitySelectSchema.parse(row)), total: Number(totals[0]?.total ?? 0) }
  },
})
