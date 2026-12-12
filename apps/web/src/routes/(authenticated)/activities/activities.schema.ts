import { z } from 'zod/v4'
import { api, collectionQueryFields } from '@/framework/api'

export const activitiesRecordSchema = api.recordSchema('/activities/detail/{id}')
const createBody = api.bodySchema('POST', '/activities/create')
const updateBody = api.bodySchema('PATCH', '/activities/update/{id}')
const record = activitiesRecordSchema.shape

const draftFields = {
  name: z.string().trim().pipe(createBody.shape.name),
  description: createBody.shape.description,
  categoryId: createBody.shape.categoryId,
  roomId: createBody.shape.roomId,
  financialKind: record.financialKind.default('none'),
  amount: z.number().nullable().default(null),
  paymentDate: createBody.shape.paymentDate,
  receipt: record.receipt.default(null),
  scheduled: z.boolean().default(false),
  dueDate: z.iso.date().nullish(),
  taskTarget: createBody.shape.taskTarget,
}

export const activitiesCreateSchema = z
  .object({
    ...draftFields,
    tenantId: createBody.shape.tenantId,
  })
  .transform(({ scheduled, dueDate, taskTarget, ...draft }, context): z.input<typeof createBody> => {
    const financial = draft.financialKind !== 'none'
    if (scheduled && !dueDate) context.addIssue({ code: 'custom', message: 'Enter a due date.', path: ['dueDate'] })
    if (!scheduled && financial && draft.amount === null) context.addIssue({ code: 'custom', message: 'A settled payment requires an amount.', path: ['amount'] })
    return {
      ...draft,
      amount: financial ? draft.amount : null,
      paymentDate: scheduled || !financial ? null : (draft.paymentDate ?? activityToday()),
      receipt: scheduled || !financial ? null : draft.receipt,
      dueDate: scheduled ? (dueDate ?? undefined) : undefined,
      taskTarget: scheduled && financial ? taskTarget : undefined,
    }
  })
  .pipe(createBody)

export const activitiesUpdateSchema = z
  .object({
    ...draftFields,
    tenantId: updateBody.shape.tenantId,
    previousTenantId: record.tenantId.optional(),
    workStatus: record.workStatus,
    tenantNote: updateBody.shape.tenantNote,
    paymentStatus: record.paymentStatus.default(null),
  })
  .transform(({ scheduled, dueDate, taskTarget, previousTenantId, tenantNote, ...draft }, context): z.input<typeof updateBody> => {
    const financial = draft.financialKind !== 'none'
    if (scheduled && !dueDate) context.addIssue({ code: 'custom', message: 'Enter a due date.', path: ['dueDate'] })
    return {
      ...draft,
      tenantNote: draft.tenantId !== undefined && draft.tenantId !== previousTenantId ? tenantNote : undefined,
      amount: financial ? draft.amount : null,
      paymentStatus: financial ? draft.paymentStatus : null,
      paymentDate: financial && draft.paymentStatus === 'settled' ? (draft.paymentDate ?? activityToday()) : null,
      receipt: financial ? draft.receipt : null,
      dueDate: scheduled ? (dueDate ?? undefined) : undefined,
      taskTarget: scheduled ? (financial ? taskTarget : 'work') : undefined,
    }
  })
  .pipe(updateBody)

export const activitiesQuerySchema = z.object({
  ...collectionQueryFields,
  sort: z.enum(['name', 'dueDate', 'occurrenceDate', 'paymentDate', 'amount', 'createdAt']).optional(),
  financialOnly: z.union([z.boolean(), z.enum(['true', 'false']).transform((value) => value === 'true')]).optional(),
  currentTenancies: z.literal('true').optional(),
  openTasks: z.literal('true').optional(),
  financialKind: record.financialKind.optional(),
  paymentStatus: z.enum(['draft', 'settled']).optional(),
  workStatus: record.workStatus.optional(),
  roomId: z.string().optional(),
  categoryId: z.string().optional(),
  paymentFrom: z.iso.date().optional(),
  paymentTo: z.iso.date().optional(),
})
export const activitiesListQuerySchema = activitiesQuerySchema.omit({ financialOnly: true })

const optionalFilter = z
  .string()
  .nullish()
  .transform((value) => value || undefined)
export const activityFiltersSchema = z
  .object({
    currentTenancies: optionalFilter,
    financialKind: optionalFilter,
    paymentStatus: optionalFilter,
    workStatus: optionalFilter,
    roomId: optionalFilter,
    categoryId: optionalFilter,
    paymentFrom: optionalFilter,
    paymentTo: optionalFilter,
    openTasks: optionalFilter,
  })
  .transform((values, context) => {
    const result = activitiesListQuerySchema.safeParse(values)
    if (!result.success) {
      for (const issue of result.error.issues) context.addIssue({ code: 'custom', message: issue.message, path: issue.path })
      return z.NEVER
    }
    return result.data
  })

export function activityToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

export function activityCreateInitialData(preset: unknown): Partial<z.input<typeof activitiesCreateSchema>> {
  return preset === 'expense' ? { financialKind: 'expense', paymentDate: activityToday(), scheduled: false } : { financialKind: 'none', scheduled: preset === 'schedule' }
}
