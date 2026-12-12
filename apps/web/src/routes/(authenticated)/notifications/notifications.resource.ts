import { defineResource, useRecord, type ListFilters } from '@southneuhof/loom'
import { api, collectionQueryFields } from '@/framework/api'
import { notificationRoutes } from '@/framework/routeAccess'
import { z } from 'zod/v4'

const querySchema = z.object({ ...collectionQueryFields, unread: z.literal('true').optional() })
const schema = api.recordSchema('/notifications/list')
const unread = api.recordSchema('/notifications/unread')
const load = api.record('/notifications/unread')
const read = api.mutate('POST', '/notifications/read')

export function useUnreadCount() {
  return useRecord(() => ({ source: { key: 'notifications', operation: 'unread', load }, schema: unread, fields: {} }))
}

export const filters: ListFilters<z.output<typeof querySchema>, { unread?: boolean }> = {
  schema: z.strictObject({ unread: z.boolean().optional() }).transform(({ unread }) => ({ unread: unread ? ('true' as const) : undefined })),
  fields: { unread: { label: 'Belum dibaca', renderer: 'checkbox' } },
  queryKeys: ['unread'],
  inlineKeys: ['unread'],
  toDraft: (query) => ({ unread: query.unread === 'true' }),
}

export const notifications = defineResource({
  key: 'notifications',
  identity: (record: z.output<typeof schema>) => record.id,
  fields: {
    title: { label: 'Notifikasi' },
    body: { label: 'Rincian' },
    createdAt: { label: 'Dibuat', display: { format: 'datetime' } },
    readAt: { label: 'Dibaca', display: { format: 'datetime' } },
  },
  list: {
    ...notificationRoutes.list,
    querySchema,
    load: api.collection('/notifications/list'),
    columns: { title: {}, body: {}, createdAt: {}, readAt: {} },
  },
  actions: {
    read: { permission: notificationRoutes.list.permission, run: (id?: string) => read({ body: id ? { id } : {} }) },
  },
})
