import { choicesSchema, completeCollection } from '../../../../schema'
import { defineRoute } from '@southneuhof/sprindle'
import { requirePermission } from '../../../../identity'
import { readOccupants } from '../occupants'

export const GET = defineRoute({
  response: choicesSchema,
  ...requirePermission('view-rooms'),
  action: async () => {
    const data = await readOccupants()
    return completeCollection(data)
  },
})
