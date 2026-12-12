import { defineEntity } from '@southneuhof/sprindle/entity'
import { activityCreateSchema, activityUpdateSchema, activitySelectSchema } from './schema'
import { activities } from './activities.table'

export const activity = defineEntity('activities', { table: activities, schemas: { create: activityCreateSchema, update: activityUpdateSchema, select: activitySelectSchema } })
