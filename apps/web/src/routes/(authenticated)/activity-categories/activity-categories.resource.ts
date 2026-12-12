import { defineResource } from '@southneuhof/loom'
import { z } from 'zod/v4'
import { api, collectionQueryFields } from '@/framework/api'
import { activityCategoryRoutes } from '@/framework/routeAccess'

const recordSchema = api.recordSchema('/activity-categories/detail/{id}')
const loadDetail = api.record('/activity-categories/detail/{id}')
const createSchema = api.bodySchema('POST', '/activity-categories/create')
const updateSchema = api.bodySchema('PATCH', '/activity-categories/update/{id}')
const invalidates = ['activities', 'recurring-plans']

export const activityCategories = defineResource({
  key: 'activity-categories',
  identity: (record: z.output<typeof recordSchema>) => record.id,
  fields: { name: { label: 'Name', input: { renderer: 'text' } } },
  list: {
    ...activityCategoryRoutes.list,
    querySchema: z.object({ ...collectionQueryFields, sort: z.enum(['name', 'createdAt']).optional() }),
    load: api.collection('/activity-categories/list'),
    columns: { name: { sortable: true } },
  },
  create: {
    ...activityCategoryRoutes.create,
    schema: createSchema,
    fields: ['name'],
    submit: (body: z.output<typeof createSchema>) => api.call('POST', '/activity-categories/create', { body }),
    invalidates,
  },
  detail: {
    ...activityCategoryRoutes.detail,
    title: 'Activity Category',
    load: loadDetail,
    fields: ['name'],
  },
  update: {
    ...activityCategoryRoutes.update,
    schema: updateSchema,
    fields: ['name'],
    load: loadDetail,
    toDraft: ({ name }) => ({ name }),
    submit: (body: z.output<typeof updateSchema>, { id }) => api.call('PATCH', '/activity-categories/update/{id}', { params: { path: { id } }, body }),
    invalidates,
  },
  delete: {
    permission: api.permission('DELETE', '/activity-categories/delete/{id}'),
    run: ({ id }) => api.call('DELETE', '/activity-categories/delete/{id}', { params: { path: { id } } }),
    invalidates,
  },
})
