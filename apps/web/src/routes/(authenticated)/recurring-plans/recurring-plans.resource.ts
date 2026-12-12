import { defineResource, type FormFieldContext } from '@southneuhof/loom'
import { z } from 'zod/v4'
import { api, collectionQueryFields } from '@/framework/api'
import { recurringPlanRoutes } from '@/framework/routeAccess'
import { permissions } from '@/stores/permissions'
import { financialKinds, taskTargets } from '../activities/activities.resource'
import { activityToday } from '../activities/activities.schema'
import { recurringPlansCreateSchema, recurringPlansUpdateSchema } from './recurring-plans.schema'

const recordSchema = api.recordSchema('/recurring-plans/detail/{id}')
const loadDetail = api.record('/recurring-plans/detail/{id}')
const categorySource = { key: 'activity-categories', operation: 'plan-options', load: api.collection('/recurring-plans/categories') }
const roomSource = { key: 'rooms', operation: 'plan-options', load: api.collection('/recurring-plans/rooms') }
const tenantSource = { key: 'users', operation: 'plan-options', load: api.collection('/recurring-plans/tenants') }
const intervals = [
  { id: 'day', name: 'Hari' },
  { id: 'week', name: 'Minggu' },
  { id: 'month', name: 'Bulan' },
] as const

type PlanContext = FormFieldContext<z.input<typeof recurringPlansCreateSchema>>
type UpdateContext = FormFieldContext<z.input<typeof recurringPlansUpdateSchema>>
const fields = {
  name: {},
  categoryId: {},
  roomId: {},
  tenantId: () => ({ renderer: 'select', visible: permissions().can('view-users'), props: { source: tenantSource, pick: 'id', view: 'name' } }),
  startDate: {},
  intervalCount: {},
  leadDays: {},
  intervalUnit: {},
  active: {},
  description: {},
  financialKind: {},
  amount: ({ draft }: PlanContext) => ({ renderer: 'number', visible: draft.financialKind !== 'none' }),
  taskTarget: ({ draft }: PlanContext) => ({ renderer: 'radio', visible: draft.financialKind !== 'none', props: { data: taskTargets, pick: 'id', view: 'name', direction: 'column' } }),
}

export const recurringPlans = defineResource({
  key: 'recurring-plans',
  identity: (record: z.output<typeof recordSchema>) => record.id,
  fields: {
    name: { label: 'Nama jadwal', input: { renderer: 'text' } },
    categoryId: { label: 'Kategori', input: { renderer: 'select', initialValue: 'activity-category-general', props: { source: categorySource, pick: 'id', view: 'name', clearable: false } } },
    categoryName: { label: 'Kategori' },
    roomId: { label: 'Kamar', input: { renderer: 'select', props: { source: roomSource, pick: 'id', view: 'name' } } },
    tenantId: { label: 'Penghuni' },
    tenantName: { label: 'Penghuni' },
    roomName: { label: 'Kamar' },
    startDate: { label: 'Jatuh tempo pertama', display: { format: 'date' }, input: { renderer: 'date', initialValue: activityToday } },
    intervalCount: { label: 'Ulangi setiap', input: { renderer: 'number', initialValue: 1 } },
    intervalUnit: {
      label: 'Satuan pengulangan',
      display: { read: (record) => intervals.find(({ id }) => id === record.intervalUnit)?.name },
      input: { renderer: 'radio', initialValue: 'week', props: { data: intervals, pick: 'id', view: 'name', direction: 'column' } },
    },
    leadDays: { label: 'Buka tugas sebelum jatuh tempo (hari)', input: { renderer: 'number', initialValue: 7 } },
    active: {
      label: 'Aktif',
      display: { renderer: 'chip', props: { options: { true: { label: 'Aktif', color: 'success' }, false: { label: 'Dijeda', color: 'warning' } } } },
      input: { renderer: 'switch', initialValue: true },
    },
    description: { label: 'Keterangan', input: { renderer: 'textarea' } },
    financialKind: {
      label: 'Jenis transaksi',
      display: { read: (record) => financialKinds.find(({ id }) => id === record.financialKind)?.name },
      input: { renderer: 'radio', initialValue: 'none', props: { data: financialKinds, pick: 'id', view: 'name', direction: 'column' } },
    },
    amount: { label: 'Perkiraan nominal', display: { format: 'number' } },
    taskTarget: { label: 'Tugas selesai saat', display: { read: (record) => taskTargets.find(({ id }) => id === record.effectiveTaskTarget)?.name } },
    nextOccurrenceDate: { label: 'Jatuh tempo berikutnya', display: { format: 'date' } },
  },
  list: {
    ...recurringPlanRoutes.list,
    querySchema: z.object({ ...collectionQueryFields, sort: z.enum(['name', 'nextOccurrenceDate', 'startDate', 'createdAt']).optional() }),
    load: api.collection('/recurring-plans/list'),
    columns: {
      name: { sortable: true },
      categoryName: {},
      roomName: {},
      tenantName: {},
      intervalCount: {},
      intervalUnit: {},
      leadDays: {},
      nextOccurrenceDate: { sortable: true },
      active: {},
    },
  },
  create: {
    ...recurringPlanRoutes.create,
    schema: recurringPlansCreateSchema,
    fields,
    submit: (body: z.output<typeof recurringPlansCreateSchema>) => api.call('POST', '/recurring-plans/create', { body }),
  },
  detail: {
    ...recurringPlanRoutes.detail,
    title: 'Jadwal berulang',
    load: loadDetail,
    fields: [
      'name',
      'description',
      'roomName',
      'tenantName',
      'startDate',
      'intervalCount',
      'intervalUnit',
      'leadDays',
      'active',
      'financialKind',
      'categoryName',
      'amount',
      'taskTarget',
      'nextOccurrenceDate',
    ],
  },
  update: {
    ...recurringPlanRoutes.update,
    schema: recurringPlansUpdateSchema,
    fields: {
      ...fields,
      startDate: ({ draft }: UpdateContext) => ({
        renderer: 'date',
        props: { helperMessage: draft.startDate && draft.startDate !== draft.originalStartDate ? 'Jadwal yang jatuh sebelum tanggal mulai baru akan dilewati.' : '' },
      }),
      active: ({ draft }: UpdateContext) => ({
        renderer: 'switch',
        props: { helperMessage: draft.active && draft.missedOccurrences ? 'Jika jadwal diaktifkan kembali, aplikasi dapat membuat kegiatan yang terlewat.' : '' },
      }),
    },
    load: loadDetail,
    toDraft: (record) => ({
      ...record,
      originalStartDate: record.startDate,
      missedOccurrences: !record.active && record.nextOccurrenceDate < activityToday(),
    }),
    submit: (body: z.output<typeof recurringPlansUpdateSchema>, { id }) => api.call('PATCH', '/recurring-plans/update/{id}', { params: { path: { id } }, body }),
    invalidates: ['activities', 'notifications'],
  },
})
