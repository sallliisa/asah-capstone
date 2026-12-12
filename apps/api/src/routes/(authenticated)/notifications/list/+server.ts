import { list, listQuery } from '@southneuhof/sprindle'
import { and, count, desc, eq, isNull, type SQL } from 'drizzle-orm'
import { z } from 'zod/v4'
import { getDb } from '../../../../db'
import { requireOrgIdentity, requirePermission } from '../../../../identity'
import { notifications } from '../notifications.table'

export const GET = list({
  ...requirePermission('view-activities'),
  query: listQuery({ unread: z.enum(['true', 'false']).optional() }),
  run: async (args) => {
    const recipient = (await requireOrgIdentity(args)).userId
    const { query } = args.state
    const where = and(...args.state.where as SQL[], eq(notifications.recipientId, recipient), query.unread === 'true' ? isNull(notifications.readAt) : undefined)
    const [data, total] = await Promise.all([
      getDb().select().from(notifications).where(where).orderBy(desc(notifications.createdAt), desc(notifications.id)).limit(query.pageSize).offset((query.page - 1) * query.pageSize),
      getDb().select({ value: count() }).from(notifications).where(where),
    ])
    return { data, total: total[0].value }
  },
})
