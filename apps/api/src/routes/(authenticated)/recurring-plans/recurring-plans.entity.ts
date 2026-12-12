import { defineEntity } from '@southneuhof/sprindle/entity'
import { recurringPlanCreateSchema, recurringPlanUpdateSchema, recurringPlanSelectSchema } from './schema'
import { recurringPlans } from './recurring-plans.table'

export const recurringPlan = defineEntity('recurring-plans', { table: recurringPlans, schemas: { create: recurringPlanCreateSchema, update: recurringPlanUpdateSchema, select: recurringPlanSelectSchema } })
