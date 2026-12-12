import { z } from 'zod/v4'
import { api } from '@/framework/api'

const createBody = api.bodySchema('POST', '/recurring-plans/create')
const updateBody = api.bodySchema('PATCH', '/recurring-plans/update/{id}')
const draft = createBody.extend({
  name: z.string().trim().pipe(createBody.shape.name),
  amount: z.number().nullable().default(null),
})

function financialDetails<T extends Pick<z.output<typeof draft>, 'financialKind'>>(draft: T) {
  return draft.financialKind === 'none' ? { ...draft, amount: null, taskTarget: null } : draft
}

export const recurringPlansCreateSchema = draft.transform(financialDetails).pipe(createBody)
export const recurringPlansUpdateSchema = draft
  .extend({
    tenantId: updateBody.shape.tenantId,
    originalStartDate: z.iso.date(),
    missedOccurrences: z.boolean(),
  })
  .transform(({ originalStartDate: _, missedOccurrences: __, ...values }): z.input<typeof updateBody> => financialDetails(values))
  .pipe(updateBody)
