import { defineResource } from '@southneuhof/loom'
import { z } from 'zod/v4'
import { appDisplayPresets } from '@/configs/display-presets'
import { appInputPresets } from '@/configs/input-presets'
import { api, collectionQueryFields } from '@/framework/api'
import { roomRoutes } from '@/framework/routeAccess'

const recordSchema = api.recordSchema('/rooms/detail/{id}')
const createSchema = api.bodySchema('POST', '/rooms/create')
const updateSchema = api.bodySchema('PATCH', '/rooms/update/{id}')
const loadDetail = api.record('/rooms/detail/{id}')
const editableFields = ['roomCode', 'name', 'description', 'roomTypeId', 'occupantId']

export const rooms = defineResource({
  key: 'rooms',
  identity: (record: z.output<typeof recordSchema>) => record.id,
  fields: {
    roomCode: { label: 'Kode kamar', input: appInputPresets.code },
    name: { label: 'Nama kamar', input: appInputPresets.name },
    description: { label: 'Keterangan', input: appInputPresets.description },
    roomTypeName: { label: 'Tipe kamar' },
    occupantName: { label: 'Penghuni' },
    createdAt: { label: 'Dibuat', display: appDisplayPresets.createdAt },
    roomTypeId: {
      label: 'Tipe kamar',
      input: {
        renderer: 'select',
        initialValue: () => 'room-type-standard',
        props: { source: { key: 'room-types', operation: 'room-options', load: api.collection('/rooms/room-types') }, pick: 'id', view: 'name', clearable: false },
      },
    },
    occupantId: {
      label: 'Penghuni',
      input: {
        renderer: 'select',
        props: { source: { key: 'users', operation: 'room-occupants', load: api.collection('/rooms/occupants') }, pick: 'id', view: 'name', clearable: true },
      },
    },
  },
  list: {
    ...roomRoutes.list,
    querySchema: z.object({ ...collectionQueryFields, sort: z.enum(['roomCode', 'name']).optional() }),
    load: api.collection('/rooms/list'),
    columns: { roomCode: { sortable: true }, name: { sortable: true }, roomTypeName: {}, occupantName: {} },
  },
  create: {
    ...roomRoutes.create,
    schema: createSchema,
    fields: editableFields,
    submit: (body: z.output<typeof createSchema>) => api.call('POST', '/rooms/create', { body }),
    invalidates: ['tenant-detector'],
  },
  detail: {
    ...roomRoutes.detail,
    title: 'Detail kamar',
    load: loadDetail,
    fields: ['roomCode', 'name', 'description', 'roomTypeName', 'occupantName', 'createdAt'],
  },
  update: {
    ...roomRoutes.update,
    schema: updateSchema,
    fields: editableFields,
    load: loadDetail,
    toDraft: ({ roomCode, name, description, roomTypeId, occupantId }) => ({ roomCode, name, description, roomTypeId, occupantId }),
    submit: (body: z.output<typeof updateSchema>, { id }) => api.call('PATCH', '/rooms/update/{id}', { params: { path: { id } }, body }),
    invalidates: ['activities', 'recurring-plans', 'issue-reports', 'tenant-detector'],
  },
  delete: {
    permission: api.permission('DELETE', '/rooms/delete/{id}'),
    run: ({ id }) => api.call('DELETE', '/rooms/delete/{id}', { params: { path: { id } } }),
    invalidates: ['tenant-detector'],
  },
})
