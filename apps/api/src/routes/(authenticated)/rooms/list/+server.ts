import { z } from 'zod/v4'
import { list, listQuery } from '@southneuhof/sprindle'
import { requirePermission } from '../../../../identity'

export const GET = list({
  ...requirePermission('view-rooms'),
  query: listQuery({ roomTypeId: z.string().optional(), occupantId: z.string().optional() }),
})
