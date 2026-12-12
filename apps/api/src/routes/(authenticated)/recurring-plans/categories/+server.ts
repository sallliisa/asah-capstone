import { choicesSchema, completeCollection } from '../../../../schema'
import { defineRoute } from '@southneuhof/sprindle'
import { asc } from 'drizzle-orm'
import { getDb } from '../../../../db'
import { requirePermission } from '../../../../identity'
import { activityCategories } from '../../activity-categories/activity-categories.table'

export const GET = defineRoute({
  response: choicesSchema,
  ...requirePermission('view-recurring-plans'),
  action: async () => {
    const data = await getDb().select({ id: activityCategories.id, name: activityCategories.name }).from(activityCategories).orderBy(asc(activityCategories.name))
    return completeCollection(data)
  },
})
