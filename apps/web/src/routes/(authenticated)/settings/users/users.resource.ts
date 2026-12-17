import { permissions } from '@/stores/permissions'
import { statusCatalog } from '@/configs/statuses'
import { defineResource, type ListFilters } from '@southneuhof/loom'
import { appDisplayPresets } from '@/configs/display-presets'
import { appInputPresets } from '@/configs/input-presets'
import { appLabels } from '@/configs/labels'
import { api, collectionQueryFields } from '@/framework/api'
import { userRoutes } from '@/framework/routeAccess'
import { z } from 'zod/v4'
import { createUserFormSchema, userUpdateFormSchema } from './users.schema'

const recordSchema = api.recordSchema('/users/detail/{id}')
const loadDetail = api.record('/users/detail/{id}')
const usersFilterSchema = z.object({
  roleId: z.string().optional(),
  accountType: z.literal('tenant').optional(),
  statusCode: recordSchema.shape.statusCode.optional(),
  rent: z.enum(['unpaid', 'overdue', 'paid-late', 'no-unpaid']).optional(),
})
const querySchema = usersFilterSchema.extend({ ...collectionQueryFields, sort: z.enum(['name', 'email']).optional() })
const usersFilterDraftSchema = z.object({
  roleId: z.union([usersFilterSchema.shape.roleId, z.literal('')]).transform((value) => value || undefined),
  accountType: z.union([usersFilterSchema.shape.accountType, z.literal('')]).transform((value) => value || undefined),
  statusCode: z.union([usersFilterSchema.shape.statusCode, z.literal('')]).transform((value) => value || undefined),
  rent: z.union([usersFilterSchema.shape.rent, z.literal('')]).transform((value) => value || undefined),
})

const everyOption = { id: '', name: 'Semua' }
const radio = { renderer: 'radio', initialValue: '' } as const
const radioOptions = { pick: 'id', view: 'name' } as const

export const userFilters: ListFilters<(typeof querySchema)['_output'], (typeof usersFilterDraftSchema)['_input']> = {
  schema: usersFilterDraftSchema,
  fields: {
    roleId: { label: 'Peran', renderer: 'text' },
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
        direction: 'column',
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
  queryKeys: ['roleId', 'accountType', 'statusCode', 'rent'],
  inlineKeys: ['roleId'],
  toDraft: (query) => ({
    roleId: usersFilterSchema.shape.roleId.safeParse(query.roleId).data,
    accountType: usersFilterSchema.shape.accountType.safeParse(query.accountType).data,
    statusCode: usersFilterSchema.shape.statusCode.safeParse(query.statusCode).data,
    rent: usersFilterSchema.shape.rent.safeParse(query.rent).data,
  }),
}

export const loadRoleOptions = api.collection('/roles/list')

export const users = defineResource({
  key: 'users',
  identity: (record: NonNullable<Awaited<ReturnType<typeof loadDetail>>>) => record.id,
  fields: {
    name: { label: appLabels.name, input: appInputPresets.name },
    email: { label: appLabels.email, input: appInputPresets.email },
    statusCode: { label: appLabels.statusCode, display: appDisplayPresets.statusCode, input: appInputPresets.statusCode },
    createdAt: { label: 'Created At', display: appDisplayPresets.createdAt },
    updatedAt: { label: 'Updated At', display: appDisplayPresets.updatedAt },
    password: { label: 'Password', input: { renderer: 'text', props: { type: 'password' } } },
    roleIds: {
      label: 'Roles',
      input: {
        renderer: 'checkbox-group',
        props: {
          source: { key: 'roles', operation: 'active-options', scope: { pageSize: 200 }, load: async (context) => (await loadRoleOptions(context)).data.filter((role) => role.active) },
          pick: 'id',
          view: 'name',
        },
      },
    },
  },
  list: {
    ...userRoutes.list,
    querySchema,
    load: api.collection('/users/list'),
    columns: {
      name: { sortable: true },
      email: { sortable: true },
      statusCode: { align: 'center' },
      createdAt: { class: 'min-w-max whitespace-nowrap' },
    },
  },
  create: {
    ...userRoutes.create,
    schema: createUserFormSchema,
    fields: ['name', 'email', 'password', 'roleIds'],
    submit: (body: z.output<typeof createUserFormSchema>) => api.call('POST', '/users/create', { body }),
  },
  detail: {
    ...userRoutes.detail,
    title: 'Detail pengguna',
    load: loadDetail,
    fields: ['name', 'email', 'statusCode', 'createdAt', 'updatedAt'],
  },
  update: {
    ...userRoutes.update,
    invalidates: ['rooms', 'activities', 'recurring-plans', 'tenant-detector'],
    schema: userUpdateFormSchema,
    fields: ['name', 'statusCode'],
    load: loadDetail,
    toDraft: ({ name, statusCode }) => ({ name, statusCode }),
    submit: (body: z.output<typeof userUpdateFormSchema>, { id }) => api.call('PATCH', '/users/update/{id}', { params: { path: { id } }, body }),
  },
})
