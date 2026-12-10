import { defineDetail, defineForm, defineResource, defineTable } from '@southneuhof/loom'
import type { ListFilters } from '@southneuhof/loom'
import { usersFilterSchema } from '@southneuhof/api/src/routes/(authenticated)/users/schema.ts'
import { roles } from '../roles/roles.resource'
import { activities } from '../../activities/activities.resource'
import { recurringPlans } from '../../recurring-plans/recurring-plans.resource'
import { rooms } from '../../rooms/rooms.resource'
import { appDisplayPresets } from '@/configs/display-presets'
import { appInputPresets } from '@/configs/input-presets'
import { appLabels } from '@/configs/labels'
import { statusCatalog } from '@/configs/statuses'
import { permissions } from '@/stores/permissions'
import { usersActions } from './users.actions'
import { createUserFormSchema, userRecordSchema, usersFilterDraftSchema, usersQuerySchema, userUpdateFormSchema } from './users.schema'

const userLabels = { ...appLabels, name: 'Nama', roleIds: 'Peran', password: 'Kata sandi' }

const everyOption = { id: '', name: 'Semua' }
const radio = { renderer: 'radio', initialValue: '' } as const
const radioOptions = { pick: 'id', view: 'name', direction: 'column' } as const

export const userFilters: ListFilters<(typeof usersQuerySchema)['_output'], (typeof usersFilterDraftSchema)['_input']> = {
  schema: usersFilterDraftSchema,
  fields: {
    accountType: {
      ...radio,
      label: 'Jenis pengguna',
      props: { ...radioOptions, data: [everyOption, { id: 'tenant', name: 'Penghuni saja' }] },
    },
    statusCode: {
      ...radio,
      label: 'Status akun',
      props: { ...radioOptions, data: [everyOption, ...Object.entries(statusCatalog).map(([id, { label }]) => ({ id, name: label }))] },
    },
    rent: () => ({
      ...radio,
      label: 'Pembayaran sewa',
      visible: permissions().can('view-activities'),
      props: {
        ...radioOptions,
        data: [
          everyOption,
          { id: 'unpaid', name: 'Ada sewa belum lunas' },
          { id: 'overdue', name: 'Ada tunggakan sewa' },
          { id: 'paid-late', name: 'Pernah bayar terlambat' },
          { id: 'no-unpaid', name: 'Tidak ada sewa belum lunas' },
        ],
      },
    }),
  },
  queryKeys: ['accountType', 'statusCode', 'rent'],
  toDraft: (query) => ({
    accountType: usersFilterSchema.shape.accountType.safeParse(query.accountType).data,
    statusCode: usersFilterSchema.shape.statusCode.safeParse(query.statusCode).data,
    rent: usersFilterSchema.shape.rent.safeParse(query.rent).data,
  }),
}

const usersTable = defineTable({
  schema: userRecordSchema,
  labels: userLabels,
  columns: {
    name: { sortable: true },
    email: { sortable: true },
    statusCode: { ...appDisplayPresets.statusCode, align: 'center' },
    createdAt: { ...appDisplayPresets.createdAt, class: 'min-w-max whitespace-nowrap' },
  },
})

const userDetail = defineDetail({
  schema: userRecordSchema,
  labels: userLabels,
  fields: {
    name: {},
    email: {},
    statusCode: appDisplayPresets.statusCode,
    createdAt: appDisplayPresets.createdAt,
    updatedAt: appDisplayPresets.updatedAt,
  },
})

const userCreateForm = defineForm({
  schema: createUserFormSchema,
  labels: userLabels,
  fields: {
    name: appInputPresets.name,
    email: appInputPresets.email,
    password: { renderer: 'text', props: { type: 'password' } },
    roleIds: {
      renderer: 'checkbox-group',
      props: {
        load: roles.actions.list,
        pick: 'id',
        view: 'name',
        searchParameters: { active: true },
      },
    },
  },
  submit: usersActions.create,
})

const userUpdateForm = defineForm({
  schema: userUpdateFormSchema,
  labels: userLabels,
  fields: { name: appInputPresets.name, statusCode: appInputPresets.statusCode },
})

export const users = defineResource({
  key: 'users',
  identity: (record: { id: string }) => record.id,
  list: {
    permission: 'list-users',
    route: { name: 'settings-users' },
    table: { ...usersTable, load: usersActions.list },
  },
  create: {
    permission: 'create-users',
    route: { name: 'settings-users-create' },
    form: userCreateForm,
  },
  detail: {
    permission: 'detail-users',
    route: { name: 'settings-users-detail', params: (id) => ({ userId: String(id) }) },
    title: 'Detail pengguna',
    detail: () => ({ ...userDetail, load: usersActions.detail }),
  },
  update: {
    permission: 'update-users',
    route: { name: 'settings-users-edit', params: (id) => ({ userId: String(id) }) },
    afterSubmit: async () => {
      await Promise.all([rooms.invalidate(), activities.invalidate(), recurringPlans.invalidate()])
    },
    form: ({ id }) => ({
      ...userUpdateForm,
      load: async (context) => {
        const record = await usersActions.detail(context)
        return record ? { name: record.name, statusCode: record.statusCode } : undefined
      },
      submit: (output: (typeof userUpdateFormSchema)['_output']) => usersActions.update(id, output),
    }),
  },
})
