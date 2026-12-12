import { defineResource, type FormFieldContext, type ListFilters } from '@southneuhof/loom'
import type { z } from 'zod/v4'
import { api } from '@/framework/api'
import { activityRoutes } from '@/framework/routeAccess'
import { permissions } from '@/stores/permissions'
import { activitiesCreateSchema, activitiesRecordSchema, activitiesUpdateSchema, activitiesListQuerySchema, activityFiltersSchema, activityToday } from './activities.schema'

const workStates = [
  { id: 'planned', name: 'Terjadwal' },
  { id: 'in_progress', name: 'Sedang dikerjakan' },
  { id: 'completed', name: 'Selesai' },
  { id: 'cancelled', name: 'Dibatalkan' },
] as const
export const financialKinds = [
  { id: 'none', name: 'Tanpa transaksi' },
  { id: 'income', name: 'Pemasukan' },
  { id: 'expense', name: 'Pengeluaran' },
] as const
const paymentStates = [
  { id: 'draft', name: 'Belum lunas' },
  { id: 'settled', name: 'Lunas' },
] as const
export const taskTargets = [
  { id: 'work', name: 'Pekerjaan selesai' },
  { id: 'payment', name: 'Pembayaran dicatat' },
] as const
const taskTargetDisplay = {
  read: (record: { taskTarget: string | null }) => taskTargets.find(({ id }) => id === record.taskTarget)?.name,
}
const workDisplay = {
  renderer: 'chip',
  props: {
    options: {
      planned: { label: 'Terjadwal', color: 'info' },
      in_progress: { label: 'Sedang dikerjakan', color: 'warning' },
      completed: { label: 'Selesai', color: 'success' },
      cancelled: { label: 'Dibatalkan', color: 'error' },
    },
  },
} as const
const financeDisplay = {
  renderer: 'chip',
  props: { options: { none: { label: 'Tanpa transaksi' }, income: { label: 'Pemasukan', color: 'success' }, expense: { label: 'Pengeluaran', color: 'warning' } } },
} as const
const paymentDisplay = { renderer: 'chip', props: { options: { draft: { label: 'Belum lunas', color: 'warning' }, settled: { label: 'Lunas', color: 'success' } } } } as const

type CreateContext = FormFieldContext<z.input<typeof activitiesCreateSchema>>
type UpdateContext = FormFieldContext<z.input<typeof activitiesUpdateSchema>>
const loadDetail = api.record('/activities/detail/{id}')
export const activityRoomSource = { key: 'rooms', operation: 'activity-options', load: api.collection('/activities/rooms') }
const categorySource = { key: 'activity-categories', operation: 'activity-options', load: api.collection('/activities/categories') }
const tenantSource = { key: 'users', operation: 'activity-options', load: api.collection('/activities/tenants') }
const tenantInput = () => ({ renderer: 'select', visible: permissions().can('view-users'), props: { source: tenantSource, pick: 'id', view: 'name' } }) as const
const taskTargetInput = { renderer: 'radio', props: { data: taskTargets, pick: 'id', view: 'name', direction: 'column' } } as const
const commonFields = {
  name: {},
  categoryId: {},
  roomId: {},
  tenantId: tenantInput,
  description: {},
}
const paymentDateLabel = (kind: string | null | undefined) => (kind === 'income' ? 'Tanggal diterima' : 'Tanggal dibayar')

export const activityFilters: ListFilters<(typeof activitiesListQuerySchema)['_output'], (typeof activityFiltersSchema)['_input'], {}> = {
  schema: activityFiltersSchema,
  defaults: { currentTenancies: '', openTasks: '', financialKind: '', paymentStatus: '', workStatus: '' },
  fields: {
    currentTenancies: {
      label: 'Cakupan data',
      renderer: 'radio',
      props: {
        data: [
          { id: '', name: 'Semua catatan' },
          { id: 'true', name: 'Penghuni saat ini dan catatan umum' },
        ],
        pick: 'id',
        view: 'name',
        direction: 'column',
      },
    },
    openTasks: {
      label: 'Tugas',
      renderer: 'radio',
      props: {
        data: [
          { id: '', name: 'Semua kegiatan' },
          { id: 'true', name: 'Tugas terbuka' },
        ],
        pick: 'id',
        view: 'name',
      },
    },
    financialKind: { label: 'Jenis transaksi', renderer: 'radio', props: { data: [{ id: '', name: 'Semua' }, ...financialKinds], pick: 'id', view: 'name' } },
    paymentStatus: { label: 'Status pembayaran', renderer: 'radio', props: { data: [{ id: '', name: 'Semua' }, ...paymentStates], pick: 'id', view: 'name' } },
    workStatus: { label: 'Status pekerjaan', renderer: 'radio', props: { data: [{ id: '', name: 'Semua' }, ...workStates], pick: 'id', view: 'name' } },
    roomId: { label: 'Kamar', renderer: 'select', props: { source: activityRoomSource, pick: 'id', view: 'name' } },
    paymentFrom: { label: 'Pembayaran dari tanggal', renderer: 'date' },
    paymentTo: { label: 'Pembayaran sampai tanggal', renderer: 'date' },
    categoryId: { label: 'Kategori', renderer: 'select', props: { source: categorySource, pick: 'id', view: 'name' } },
  },
  queryKeys: ['currentTenancies', 'openTasks', 'financialKind', 'paymentStatus', 'workStatus', 'roomId', 'categoryId', 'paymentFrom', 'paymentTo'],
  toDraft: (query) => ({
    currentTenancies: query.currentTenancies === 'true' ? 'true' : '',
    categoryId: typeof query.categoryId === 'string' ? query.categoryId : undefined,
    openTasks: query.openTasks === 'true' ? 'true' : '',
    financialKind: typeof query.financialKind === 'string' ? query.financialKind : '',
    paymentStatus: typeof query.paymentStatus === 'string' ? query.paymentStatus : '',
    workStatus: typeof query.workStatus === 'string' ? query.workStatus : '',
    roomId: typeof query.roomId === 'string' ? query.roomId : undefined,
    paymentFrom: typeof query.paymentFrom === 'string' ? query.paymentFrom : undefined,
    paymentTo: typeof query.paymentTo === 'string' ? query.paymentTo : undefined,
  }),
}

export const activities = defineResource({
  key: 'activities',
  identity: (record: z.output<typeof activitiesRecordSchema>) => record.id,
  fields: {
    name: { label: 'Nama kegiatan', input: { renderer: 'text' } },
    description: { label: 'Keterangan', input: { renderer: 'textarea' } },
    roomId: { label: 'Kamar', input: { renderer: 'select', props: { source: activityRoomSource, pick: 'id', view: 'name' } } },
    tenantId: { label: 'Penghuni' },
    tenantNote: { label: 'Catatan perubahan penghuni (opsional)' },
    tenantName: { label: 'Penghuni' },
    roomName: { label: 'Kamar' },
    workStatus: { label: 'Status pekerjaan', display: workDisplay, input: { renderer: 'radio', props: { data: workStates, pick: 'id', view: 'name', direction: 'column' } } },
    completedDate: { label: 'Tanggal selesai', display: { format: 'date' } },
    financialKind: {
      label: 'Jenis transaksi',
      display: financeDisplay,
      input: { renderer: 'radio', initialValue: 'none', props: { data: financialKinds, pick: 'id', view: 'name', direction: 'column' } },
    },
    categoryId: { label: 'Kategori', input: { renderer: 'select', initialValue: 'activity-category-general', props: { source: categorySource, pick: 'id', view: 'name', clearable: false } } },
    categoryName: { label: 'Kategori' },
    amount: { label: 'Nominal', display: { format: 'number' } },
    paymentStatus: { label: 'Status pembayaran', display: paymentDisplay },
    paymentDate: { label: 'Tanggal pembayaran', display: { format: 'date' } },
    receipt: { label: 'Bukti pembayaran', display: { renderer: 'file' } },
    planName: { label: 'Jadwal berulang' },
    dueDate: { label: 'Jatuh tempo', display: { format: 'date' } },
    taskTarget: { label: 'Tugas selesai saat', display: taskTargetDisplay },
  },
  list: {
    ...activityRoutes.list,
    querySchema: activitiesListQuerySchema,
    load: api.collection('/activities/list'),
    columns: {
      name: { sortable: true },
      roomName: {},
      tenantName: {},
      workStatus: {},
      financialKind: {},
      categoryName: {},
      amount: { sortable: true },
      paymentStatus: {},
      dueDate: { sortable: true },
      paymentDate: { sortable: true },
    },
  },
  detail: {
    ...activityRoutes.detail,
    title: 'Detail kegiatan',
    load: loadDetail,
    fields: {
      name: {},
      description: {},
      roomName: {},
      tenantName: {},
      workStatus: {},
      completedDate: {},
      financialKind: {},
      categoryName: {},
      amount: { emphasis: 'strong' },
      paymentStatus: {},
      paymentDate: ({ record }) => ({ label: paymentDateLabel(record.financialKind), format: 'date' }),
      receipt: {},
      planName: {},
      dueDate: {},
      taskTarget: {},
    },
    sections: [
      { title: 'Kegiatan', fields: ['name', 'description', 'workStatus', 'completedDate', 'categoryName', 'roomName', 'tenantName'] },
      { title: 'Pembayaran', fields: ['amount', 'financialKind', 'paymentStatus', 'paymentDate', 'receipt'] },
      { title: 'Jadwal', fields: ['dueDate', 'taskTarget', 'planName'] },
    ],
  },
  create: {
    ...activityRoutes.create,
    schema: activitiesCreateSchema,
    fields: {
      ...commonFields,
      dueDate: ({ draft }: CreateContext) => ({ renderer: 'date', visible: draft.scheduled, required: true }),
      financialKind: {},
      amount: ({ draft }: CreateContext) => ({ renderer: 'number', visible: draft.financialKind !== 'none', required: !draft.scheduled }),
      taskTarget: ({ draft }: CreateContext) => ({ ...taskTargetInput, visible: draft.scheduled && draft.financialKind !== 'none' }),
      paymentDate: ({ draft }: CreateContext) => ({
        renderer: 'date',
        label: paymentDateLabel(draft.financialKind),
        visible: !draft.scheduled && draft.financialKind !== 'none',
        initialValue: activityToday,
      }),
      receipt: ({ draft }: CreateContext) => ({ renderer: 'file', visible: !draft.scheduled && draft.financialKind !== 'none' }),
    },
    submit: (body: z.output<typeof activitiesCreateSchema>) => api.call('POST', '/activities/create', { body }),
    invalidates: ['notifications'],
  },
  update: {
    ...activityRoutes.update,
    schema: activitiesUpdateSchema,
    fields: {
      ...commonFields,
      tenantNote: ({ draft }: UpdateContext) => ({ renderer: 'textarea', visible: draft.tenantId !== undefined && draft.tenantId !== draft.previousTenantId && permissions().can('view-users') }),
      workStatus: {},
      dueDate: ({ draft }: UpdateContext) => ({ renderer: 'date', visible: draft.scheduled, required: true }),
      financialKind: {},
      taskTarget: ({ draft }: UpdateContext) => ({ ...taskTargetInput, visible: draft.scheduled && draft.financialKind !== 'none' }),
      paymentStatus: ({ draft }: UpdateContext) => ({ renderer: 'radio', visible: draft.financialKind !== 'none', props: { data: paymentStates, pick: 'id', view: 'name', direction: 'column' } }),
      amount: ({ draft }: UpdateContext) => ({ renderer: 'number', visible: draft.financialKind !== 'none', required: draft.paymentStatus === 'settled' }),
      paymentDate: ({ draft }: UpdateContext) => ({
        renderer: 'date',
        label: paymentDateLabel(draft.financialKind),
        visible: draft.financialKind !== 'none' && draft.paymentStatus === 'settled',
        initialValue: activityToday,
      }),
      receipt: ({ draft }: UpdateContext) => ({ renderer: 'file', visible: draft.financialKind !== 'none' }),
    },
    load: loadDetail,
    toDraft: (record) => ({
      name: record.name,
      description: record.description,
      roomId: record.roomId,
      tenantId: record.tenantId,
      previousTenantId: record.tenantId,
      workStatus: record.workStatus,
      financialKind: record.financialKind,
      categoryId: record.categoryId,
      amount: record.amount,
      paymentStatus: record.paymentStatus ?? 'settled',
      scheduled: !!record.dueDate,
      dueDate: record.dueDate,
      taskTarget: record.taskTarget ?? undefined,
      ...(record.paymentDate && { paymentDate: record.paymentDate }),
      receipt: record.receipt,
    }),
    submit: (body: z.output<typeof activitiesUpdateSchema>, { id }) => api.call('PATCH', '/activities/update/{id}', { params: { path: { id } }, body }),
  },
})
