import { defineResource, useRecord } from '@southneuhof/loom'
import { api, collectionQueryFields } from '@/framework/api'
import { notificationRoutes } from '@/framework/routeAccess'
import { z } from 'zod/v4'

const querySchema = z.object({ ...collectionQueryFields, unread: z.literal('true').optional() })
const schema = api.recordSchema('/notifications/list')
const unread = api.recordSchema('/notifications/unread')
const load = api.record('/notifications/unread')
const read = api.mutate('POST', '/notifications/read')

export const loadNotifications = api.collection('/notifications/list')

const loadUnread = async (context: Parameters<typeof load>[0]) => {
  try {
    return await load(context)
  } catch {
    return { unread: 0 }
  }
}

export function useUnreadCount() {
  return useRecord(() => ({ source: { key: 'notifications', operation: 'unread', load: loadUnread }, schema: unread, fields: {} }))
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
    load: loadNotifications,
    columns: { title: {}, body: {}, createdAt: {}, readAt: {} },
  },
  actions: {
    read: { permission: notificationRoutes.list.permission, run: (id?: string) => read({ body: id ? { id } : {} }) },
  },
})
