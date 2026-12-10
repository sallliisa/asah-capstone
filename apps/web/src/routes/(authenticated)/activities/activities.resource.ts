import { defineDetail, defineForm, defineResource, defineTable, type DetailFieldContext, type FormFieldContext, type ListFilters } from '@southneuhof/loom'
import { permissions } from '@/stores/permissions'
import { activitiesActions } from './activities.actions'
import { activitiesCreateSchema, activitiesRecordSchema, activitiesUpdateSchema, activitiesListQuerySchema, activityFiltersSchema, activityToday } from './activities.schema'

export const workStates = [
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
export const paymentStates = [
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
const labels = {
  name: 'Nama kegiatan',
  description: 'Keterangan',
  roomId: 'Kamar',
  tenantId: 'Penghuni',
  tenantName: 'Penghuni',
  roomName: 'Kamar',
  workStatus: 'Status pekerjaan',
  completedDate: 'Tanggal selesai',
  financialKind: 'Jenis transaksi',
  categoryId: 'Kategori',
  categoryName: 'Kategori',
  amount: 'Nominal',
  paymentStatus: 'Status pembayaran',
  paymentDate: 'Tanggal pembayaran',
  receipt: 'Bukti pembayaran',
  planName: 'Jadwal berulang',
  occurrenceDate: 'Tanggal terjadwal',
  dueDate: 'Jatuh tempo',
  taskTarget: 'Tugas selesai saat',
}
const amountDisplay = { format: 'number' }
const table = defineTable({
  schema: activitiesRecordSchema,
  labels,
  columns: {
    name: { sortable: true },
    roomName: {},
    tenantName: {},
    workStatus: workDisplay,
    financialKind: financeDisplay,
    categoryName: {},
    amount: { ...amountDisplay, sortable: true },
    paymentStatus: paymentDisplay,
    dueDate: { format: 'date', sortable: true },
    paymentDate: { format: 'date', sortable: true },
  },
})
const detail = defineDetail({
  schema: activitiesRecordSchema,
  labels,
  fields: {
    name: {},
    description: {},
    roomName: {},
    tenantName: {},
    workStatus: workDisplay,
    completedDate: { format: 'date' },
    financialKind: financeDisplay,
    categoryName: {},
    amount: amountDisplay,
    paymentStatus: paymentDisplay,
    paymentDate: ({ record }: DetailFieldContext<(typeof activitiesRecordSchema)['_output'], {}>) =>
      ({ label: record.financialKind === 'income' ? 'Tanggal diterima' : 'Tanggal dibayar', format: 'date' }) as const,
    receipt: { renderer: 'file' },
    planName: {},
    dueDate: { format: 'date' },
    taskTarget: taskTargetDisplay,
  },
})
type CreateInput = (typeof activitiesCreateSchema)['_input']
type CreateContext = { scheduled?: boolean }
type UpdateInput = (typeof activitiesUpdateSchema)['_input']
const activityFields = {
  name: { renderer: 'text' },
  categoryId: {
    renderer: 'select',
    initialValue: 'activity-category-general',
    props: { load: activitiesActions.categories, resource: 'activity-categories', pick: 'id', view: 'name', clearable: false },
  },
  roomId: { renderer: 'select', props: { load: activitiesActions.rooms, pick: 'id', view: 'name', clearable: true } },
  tenantId: { renderer: 'select', props: { load: activitiesActions.tenants, pick: 'id', view: 'name', clearable: true } },
  description: { renderer: 'textarea' },
} as const
const financialKindField = { renderer: 'radio', initialValue: 'none', props: { data: financialKinds, pick: 'id', view: 'name', direction: 'column' } } as const
const taskTargetField = { renderer: 'radio', props: { data: taskTargets, pick: 'id', view: 'name', direction: 'column' } } as const
const createFields = {
  ...activityFields,
  dueDate: ({ context }: FormFieldContext<CreateInput, CreateContext>) => ({ renderer: 'date', visible: Boolean(context.scheduled) }) as const,
  financialKind: financialKindField,
  amount: ({ draft }: FormFieldContext<CreateInput, {}>) => ({ renderer: 'number', visible: draft.financialKind !== 'none' }) as const,
  taskTarget: ({ context, draft }: FormFieldContext<CreateInput, CreateContext>) => ({ ...taskTargetField, visible: Boolean(context.scheduled) && draft.financialKind !== 'none' }),
  paymentDate: ({ context, draft }: FormFieldContext<CreateInput, CreateContext>) =>
    ({
      renderer: 'date',
      label: draft.financialKind === 'income' ? 'Tanggal diterima' : 'Tanggal dibayar',
      visible: !context.scheduled && draft.financialKind !== 'none',
      initialValue: activityToday,
    }) as const,
  receipt: ({ context, draft }: FormFieldContext<CreateInput, CreateContext>) => ({ renderer: 'file', visible: !context.scheduled && draft.financialKind !== 'none' }) as const,
} as const
const updateFields = {
  ...activityFields,
  workStatus: { renderer: 'radio', props: { data: workStates, pick: 'id', view: 'name', direction: 'column' } },
  financialKind: financialKindField,
  paymentStatus: ({ draft }: FormFieldContext<UpdateInput, {}>) =>
    ({ renderer: 'radio', visible: draft.financialKind !== 'none', initialValue: 'settled', props: { data: paymentStates, pick: 'id', view: 'name', direction: 'column' } }) as const,
  amount: ({ draft }: FormFieldContext<UpdateInput, {}>) => ({ renderer: 'number', visible: draft.financialKind !== 'none' }) as const,
  paymentDate: ({ draft }: FormFieldContext<UpdateInput, {}>) =>
    ({
      renderer: 'date',
      label: draft.financialKind === 'income' ? 'Tanggal diterima' : 'Tanggal dibayar',
      visible: draft.financialKind !== 'none' && draft.paymentStatus === 'settled',
      initialValue: activityToday,
    }) as const,
  receipt: ({ draft }: FormFieldContext<UpdateInput, {}>) => ({ renderer: 'file', visible: draft.financialKind !== 'none' }) as const,
} as const
const createForm = defineForm({ schema: activitiesCreateSchema, labels, fields: createFields })

export const activityFilters: ListFilters<(typeof activitiesListQuerySchema)['_output'], (typeof activityFiltersSchema)['_input'], {}> = {
  schema: activityFiltersSchema,
  fields: {
    currentTenancies: {
      label: 'Cakupan data',
      renderer: 'radio',
      initialValue: '',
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
      initialValue: '',
      props: {
        data: [
          { id: '', name: 'Semua kegiatan' },
          { id: 'true', name: 'Tugas terbuka' },
        ],
        pick: 'id',
        view: 'name',
        direction: 'column',
      },
    },
    financialKind: { label: 'Jenis transaksi', renderer: 'radio', initialValue: '', props: { data: [{ id: '', name: 'Semua' }, ...financialKinds], pick: 'id', view: 'name', direction: 'column' } },
    paymentStatus: { label: 'Status pembayaran', renderer: 'radio', initialValue: '', props: { data: [{ id: '', name: 'Semua' }, ...paymentStates], pick: 'id', view: 'name', direction: 'column' } },
    workStatus: { label: 'Status pekerjaan', renderer: 'radio', initialValue: '', props: { data: [{ id: '', name: 'Semua' }, ...workStates], pick: 'id', view: 'name', direction: 'column' } },
    roomId: { label: 'Kamar', renderer: 'select', props: { load: activitiesActions.rooms, pick: 'id', view: 'name' } },
    paymentFrom: { label: 'Pembayaran dari tanggal', renderer: 'date' },
    paymentTo: { label: 'Pembayaran sampai tanggal', renderer: 'date' },
    categoryId: { label: 'Kategori', renderer: 'select', props: { load: activitiesActions.categories, resource: 'activity-categories', pick: 'id', view: 'name' } },
  },
  queryKeys: ['currentTenancies', 'openTasks', 'financialKind', 'paymentStatus', 'workStatus', 'roomId', 'categoryId', 'paymentFrom', 'paymentTo'],
  toDraft: (query) => ({
    currentTenancies: query.currentTenancies === 'true' ? 'true' : undefined,
    categoryId: typeof query.categoryId === 'string' ? query.categoryId : undefined,
    openTasks: query.openTasks === 'true' ? 'true' : undefined,
    financialKind: typeof query.financialKind === 'string' ? query.financialKind : undefined,
    paymentStatus: typeof query.paymentStatus === 'string' ? query.paymentStatus : undefined,
    workStatus: typeof query.workStatus === 'string' ? query.workStatus : undefined,
    roomId: typeof query.roomId === 'string' ? query.roomId : undefined,
    paymentFrom: typeof query.paymentFrom === 'string' ? query.paymentFrom : undefined,
    paymentTo: typeof query.paymentTo === 'string' ? query.paymentTo : undefined,
  }),
}
type ActivityRecord = (typeof activitiesRecordSchema)['_output']
const activityParams = (id: string) => ({ activityId: id })
const activityDetail = () => ({ ...detail, load: activitiesActions.detail })
const saveNewActivity = (input: (typeof activitiesCreateSchema)['_output']): Promise<ActivityRecord> => activitiesActions.create(input)
const activityUpdateForm = ({ id, record }: { id: string; record: Readonly<ActivityRecord> }) => ({
  ...defineForm({
    schema: activitiesUpdateSchema,
    labels,
    fields: {
      ...updateFields,
      dueDate: { renderer: 'date', visible: record.dueDate !== null },
      taskTarget: ({ draft }: FormFieldContext<UpdateInput, {}>) => ({ ...taskTargetField, visible: record.dueDate !== null && draft.financialKind !== 'none' }),
      tenantId: { ...activityFields.tenantId, visible: permissions().can('view-users') },
      tenantNote: ({ draft }: FormFieldContext<UpdateInput, {}>) => ({
        renderer: 'textarea',
        label: 'Catatan perubahan penghuni (opsional)',
        visible: draft.tenantId !== undefined && draft.tenantId !== record.tenantId,
      }),
    },
  }),
  initialData: {
    name: record.name,
    description: record.description,
    roomId: record.roomId,
    tenantId: record.tenantId,
    workStatus: record.workStatus,
    financialKind: record.financialKind,
    categoryId: record.categoryId,
    amount: record.amount,
    paymentStatus: record.paymentStatus,
    ...(record.dueDate ? { dueDate: record.dueDate, taskTarget: record.taskTarget ?? undefined } : {}),
    ...(record.paymentDate ? { paymentDate: record.paymentDate } : {}),
    receipt: record.receipt,
  },
  submit: (output: (typeof activitiesUpdateSchema)['_output']): Promise<ActivityRecord> => activitiesActions.update(id, output),
})
export const activities = defineResource({
  key: 'activities',
  identity: (record: { id: string }) => record.id,
  actions: { tenants: activitiesActions.tenants, rooms: activitiesActions.rooms, summary: activitiesActions.summary, attributions: activitiesActions.attributions },
  list: { permission: 'view-activities', route: { name: 'activities' }, table: { ...table, load: activitiesActions.list } },
  create: { permission: 'create-activities', route: { name: 'activities-create' }, form: { ...createForm, submit: saveNewActivity } },
  detail: { permission: 'view-activities', route: { name: 'activities-detail', params: activityParams }, title: 'Activity', detail: activityDetail },
  update: { permission: 'update-activities', route: { name: 'activities-edit', params: activityParams }, load: activitiesActions.detail, form: activityUpdateForm },
})
