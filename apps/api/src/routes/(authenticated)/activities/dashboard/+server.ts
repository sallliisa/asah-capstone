import { z } from 'zod/v4'
import { listMetaSchema, defineRoute } from '@southneuhof/sprindle'
import { requirePermission } from '../../../../identity'
import { activityDashboardQuerySchema, activityDashboardSchema } from '../schema'
import { readCashDashboard } from './projection'

export const GET = defineRoute({
  ...requirePermission('view-activities'),
  query: activityDashboardQuerySchema,
  response: z.object({ data: z.array(activityDashboardSchema), meta: listMetaSchema }),
  action: async ({ query }) => ({ data: [await readCashDashboard(query)], meta: { page: 1, pageSize: 1, total: 1 } }),
})
