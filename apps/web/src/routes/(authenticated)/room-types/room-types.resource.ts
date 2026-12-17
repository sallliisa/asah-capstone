import { defineResource } from '@southneuhof/loom'
import { z } from 'zod/v4'
import { appInputPresets } from '@/configs/input-presets'
import { api, collectionQueryFields } from '@/framework/api'
import { roomTypeRoutes } from '@/framework/routeAccess'

const recordSchema = api.recordSchema('/room-types/detail/{id}')
const createSchema = api.bodySchema('POST', '/room-types/create')
const updateSchema = api.bodySchema('PATCH', '/room-types/update/{id}')
const loadDetail = api.record('/room-types/detail/{id}')
const editableFields = ['name', 'cost'] as const

export const roomTypes = defineResource({
  key: 'room-types',
  identity: (record: z.output<typeof recordSchema>) => record.id,
  fields: {
    name: { label: 'Name', input: appInputPresets.name },
    cost: { label: 'Cost', display: { format: 'number' }, input: { renderer: 'number' } },
  },
  list: {
    ...roomTypeRoutes.list,
    querySchema: z.object({ ...collectionQueryFields, sort: z.enum(['name', 'cost']).optional() }),
    load: api.collection('/room-types/list'),
    columns: { name: { sortable: true }, cost: { sortable: true } },
  },
  create: {
    ...roomTypeRoutes.create,
    schema: createSchema,
    fields: editableFields,
    submit: (body: z.output<typeof createSchema>) => api.call('POST', '/room-types/create', { body }),
  },
  detail: {
    ...roomTypeRoutes.detail,
    title: 'Room Type',
    load: loadDetail,
    fields: editableFields,
  },
  update: {
    ...roomTypeRoutes.update,
    schema: updateSchema,
    fields: editableFields,
    load: loadDetail,
    toDraft: ({ name, cost }) => ({ name, cost }),
    submit: (body: z.output<typeof updateSchema>, { id }) => api.call('PATCH', '/room-types/update/{id}', { params: { path: { id } }, body }),
    invalidates: ['rooms'],
  },
  delete: {
    permission: api.permission('DELETE', '/room-types/delete/{id}'),
    run: ({ id }) => api.call('DELETE', '/room-types/delete/{id}', { params: { path: { id } } }),
  },
})
