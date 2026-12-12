import { choicesSchema, completeCollection } from '../../../../schema'
import { defineRoute } from '@southneuhof/sprindle'
import { requirePermission } from '../../../../identity'
import { readTenants } from '../../../../tenant-reference'

export const GET = defineRoute({
  response: choicesSchema,
  ...requirePermission('view-users'),
  action: async () => {
    const data = await readTenants()
    return completeCollection(data)
  },
})
